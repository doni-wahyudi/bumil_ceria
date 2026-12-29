/**
 * Storage abstraction layer.
 * Currently uses localStorage. Designed to be swapped with Supabase.
 *
 * All functions follow a consistent async interface so the Supabase
 * migration will be a drop-in replacement without changing consumers.
 */

import { getSupabase, getSession, getDeviceUserId } from './supabaseClient';
import {
  markCloudDataDirty,
  clearPendingCloudChanges,
  registerCloudUploader,
} from './cloudAutoSync';
import { DEFAULT_PAPA_VOICE_BONDING } from '../data/papaVoiceBondingData';
import { DEFAULT_YOGA_ACTIVITY } from '../data/yogaActivityData';

export const PAPA_VOICE_EVENT = 'bumpbuddy:papa-voice-changed';
export const CUSTOM_WEEKLY_TASKS_EVENT = 'bumpbuddy:custom-weekly-tasks-changed';
export const YOGA_ACTIVITY_EVENT = 'bumpbuddy:yoga-activity-changed';

function notifyPapaVoiceChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PAPA_VOICE_EVENT));
  }
}

function notifyCustomWeeklyTasksChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CUSTOM_WEEKLY_TASKS_EVENT));
  }
}

function notifyYogaActivityChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(YOGA_ACTIVITY_EVENT));
  }
}

let isHydratingFromCloud = false;

/**
 * Get authenticated Supabase user ID, or null if guest / logged out.
 */
export async function getAuthenticatedUserId() {
  try {
    const { data } = await getSession();
    if (data?.session?.user?.id) {
      return data.session.user.id;
    }
  } catch {
    // fallback
  }
  return null;
}

/**
 * Get effective user ID: prefers authenticated Supabase user ID, falls back to persistent device ID.
 */
export async function getEffectiveUserId() {
  const authId = await getAuthenticatedUserId();
  if (authId) return authId;
  return getDeviceUserId();
}

const DEFAULT_PREGNANCY_ID = 'preg_1';

const STORAGE_KEYS = {
  PROFILE: 'bumpbuddy_profile',
  PREGNANCIES: 'bumpbuddy_pregnancies',
  ACTIVE_PREGNANCY_ID: 'bumpbuddy_active_pregnancy_id',
  CHECKLIST: 'bumpbuddy_checklist',
  ONBOARDING_DONE: 'bumpbuddy_onboarding_done',
  USG_STATUS: 'bumpbuddy_usg_status',
  HOSPITAL_BAG: 'bumpbuddy_hospital_bag',
  CUSTOM_BAG_ITEMS: 'bumpbuddy_custom_bag_items',
  HOSPITAL_BAG_OVERRIDES: 'bumpbuddy_hospital_bag_overrides',
  DOCTOR_VISITS: 'bumpbuddy_doctor_visits',
  DOCTOR_QUESTIONS: 'bumpbuddy_doctor_questions',
  DAILY_LOGS: 'bumpbuddy_daily_logs',
  KICK_SESSIONS: 'bumpbuddy_kick_sessions',
  CONTRACTION_RECORDS: 'bumpbuddy_contraction_records',
  LABOR_BUDGET: 'bumpbuddy_labor_budget',
  USG_RECORDS: 'bumpbuddy_usg_records',
  MATERNAL_VITALS: 'bumpbuddy_maternal_vitals',
  ISLAMIC_DAILY: 'bumpbuddy_islamic_daily',
  ISLAMIC_LIBRARY: 'bumpbuddy_islamic_library',
  JOURNAL_ENTRIES: 'bumpbuddy_journal_entries',
  SUPPLEMENT_LOGS: 'bumpbuddy_supplement_logs',
  SUPPLEMENT_SETTINGS: 'bumpbuddy_supplement_settings',
  SYMPTOM_LOGS: 'bumpbuddy_symptom_logs',
  CUSTOM_PROVIDERS: 'bumpbuddy_custom_providers',
  BIRTH_PLAN: 'bumpbuddy_birth_plan',
  PAPA_MISSIONS: 'bumpbuddy_papa_missions',
  PAPA_VOICE_BONDING: 'bumpbuddy_papa_voice_bonding',
  CUSTOM_WEEKLY_TASKS: 'bumpbuddy_custom_weekly_tasks',
  YOGA_ACTIVITY: 'bumpbuddy_yoga_activity',
  ARTICLE_PROGRESS: 'bumpbuddy_article_progress',
  POSTPARTUM_DATA: 'bumpbuddy_postpartum_data',
  CLOUD_SYNC_META: 'bumpbuddy_cloud_sync_meta',
};

const PER_PREGNANCY_KEYS = [
  STORAGE_KEYS.PROFILE,
  STORAGE_KEYS.CHECKLIST,
  STORAGE_KEYS.USG_STATUS,
  STORAGE_KEYS.HOSPITAL_BAG,
  STORAGE_KEYS.CUSTOM_BAG_ITEMS,
  STORAGE_KEYS.HOSPITAL_BAG_OVERRIDES,
  STORAGE_KEYS.DOCTOR_VISITS,
  STORAGE_KEYS.DOCTOR_QUESTIONS,
  STORAGE_KEYS.DAILY_LOGS,
  STORAGE_KEYS.KICK_SESSIONS,
  STORAGE_KEYS.CONTRACTION_RECORDS,
  STORAGE_KEYS.LABOR_BUDGET,
  STORAGE_KEYS.USG_RECORDS,
  STORAGE_KEYS.MATERNAL_VITALS,
  STORAGE_KEYS.ISLAMIC_DAILY,
  STORAGE_KEYS.ISLAMIC_LIBRARY,
  STORAGE_KEYS.JOURNAL_ENTRIES,
  STORAGE_KEYS.SUPPLEMENT_LOGS,
  STORAGE_KEYS.SUPPLEMENT_SETTINGS,
  STORAGE_KEYS.SYMPTOM_LOGS,
  STORAGE_KEYS.BIRTH_PLAN,
  STORAGE_KEYS.PAPA_MISSIONS,
  STORAGE_KEYS.PAPA_VOICE_BONDING,
  STORAGE_KEYS.CUSTOM_WEEKLY_TASKS,
  STORAGE_KEYS.YOGA_ACTIVITY,
  STORAGE_KEYS.ARTICLE_PROGRESS,
  STORAGE_KEYS.POSTPARTUM_DATA,
];

export function getActivePregnancyId() {
  try {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_PREGNANCY_ID) || DEFAULT_PREGNANCY_ID;
  } catch {
    return DEFAULT_PREGNANCY_ID;
  }
}

export function scopedKey(baseKey, pregnancyId = getActivePregnancyId()) {
  if (!pregnancyId || pregnancyId === DEFAULT_PREGNANCY_ID) {
    return baseKey;
  }
  return `${baseKey}__${pregnancyId}`;
}

function readScopedJSON(baseKey, pregnancyId, fallback) {
  try {
    const raw = localStorage.getItem(scopedKey(baseKey, pregnancyId));
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeScopedJSON(baseKey, pregnancyId, value) {
  localStorage.setItem(scopedKey(baseKey, pregnancyId), JSON.stringify(value));
  if (!isHydratingFromCloud) {
    markCloudDataDirty();
  }
}

function readPregnanciesRaw() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PREGNANCIES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writePregnanciesRaw(list) {
  localStorage.setItem(STORAGE_KEYS.PREGNANCIES, JSON.stringify(list));
}

function syncProfileToRegistry(profile, pregnancyId = getActivePregnancyId()) {
  if (!profile) return;
  const list = readPregnanciesRaw();
  const idx = list.findIndex((p) => p.id === pregnancyId);
  const childNumber = Math.max(1, parseInt(profile.childNumber, 10) || 1);
  const babyNickname = String(profile.babyNickname || '').trim();
  const hpht = profile.hpht || '';
  if (idx >= 0) {
    list[idx] = {
      ...list[idx],
      childNumber,
      babyNickname,
      hpht: hpht || list[idx].hpht,
    };
  } else {
    list.push({
      id: pregnancyId,
      childNumber,
      babyNickname,
      hpht,
      status: 'active',
      birthDate: '',
      birthWeightGrams: '',
      createdAt: new Date().toISOString(),
    });
  }
  writePregnanciesRaw(list);
}

// ---- Profile & Multi-Pregnancy Management ----

export async function ensurePregnancyRegistry() {
  const list = readPregnanciesRaw();
  if (list.length > 0) return list;
  const activeId = getActivePregnancyId();
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.PROFILE, activeId));
    if (raw) {
      const profile = JSON.parse(raw);
      syncProfileToRegistry(profile, activeId);
      return readPregnanciesRaw();
    }
  } catch {
    // Ignore parse error
  }
  return [];
}

export async function getPregnancies() {
  const list = await ensurePregnancyRegistry();
  return [...list].sort((a, b) => (a.childNumber || 1) - (b.childNumber || 1));
}

export async function getProfile(pregnancyId = getActivePregnancyId()) {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.PROFILE, pregnancyId));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      ...parsed,
      childNumber: Math.max(1, parseInt(parsed.childNumber, 10) || 1),
      babyNickname: parsed.babyNickname || '',
    };
  } catch {
    return null;
  }
}

export async function saveProfile(profile, pregnancyId = getActivePregnancyId()) {
  const normalized = {
    ...profile,
    childNumber: Math.max(1, parseInt(profile?.childNumber, 10) || 1),
    babyNickname: String(profile?.babyNickname || '').trim(),
  };
  localStorage.setItem(scopedKey(STORAGE_KEYS.PROFILE, pregnancyId), JSON.stringify(normalized));
  syncProfileToRegistry(normalized, pregnancyId);
  if (!isHydratingFromCloud) {
    markCloudDataDirty();
  }
  return normalized;
}

export async function updateProfile(updates, pregnancyId = getActivePregnancyId()) {
  const current = await getProfile(pregnancyId);
  const updated = { ...current, ...updates };
  return saveProfile(updated, pregnancyId);
}

export async function createPregnancy({
  childNumber,
  babyNickname = '',
  hpht,
  hphtSource = 'hpht',
  status = 'active',
}) {
  const list = await ensurePregnancyRegistry();
  const currentProfile = (await getProfile()) || {};
  const nextChildNumber = Math.max(1, parseInt(childNumber, 10) || list.length + 1);
  const newId = `preg_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`;

  const prevWithWeight = list.find((p) => p.birthWeightGrams && !Number.isNaN(parseFloat(p.birthWeightGrams)));
  let inferredPrevWeight = currentProfile.clinicalContext?.prevBirthWeight || 'normal';
  if (prevWithWeight) {
    const bw = parseFloat(prevWithWeight.birthWeightGrams);
    if (bw < 2500) inferredPrevWeight = 'low';
    else if (bw > 4000) inferredPrevWeight = 'high';
    else inferredPrevWeight = 'normal';
  }

  const newProfile = {
    mamaName: currentProfile.mamaName || 'Mama',
    papaName: currentProfile.papaName || 'Papa',
    insuranceType: currentProfile.insuranceType || 'bpjs',
    hospitalName: currentProfile.hospitalName || '',
    hospitalAddress: currentProfile.hospitalAddress || '',
    doctorName: currentProfile.doctorName || '',
    papaWhatsapp: currentProfile.papaWhatsapp || '',
    p4k: currentProfile.p4k || {},
    heightCm: currentProfile.heightCm || null,
    prePregnancyWeight: currentProfile.prePregnancyWeight || null,
    childNumber: nextChildNumber,
    babyNickname: String(babyNickname || '').trim(),
    hpht,
    hphtSource,
    clinicalContext: {
      ...(currentProfile.clinicalContext || {}),
      dateSource: hphtSource,
      parity: nextChildNumber > 1 ? 'multipara' : 'first',
      ...(nextChildNumber > 1 ? { prevBirthWeight: inferredPrevWeight } : {}),
    },
  };

  list.push({
    id: newId,
    childNumber: nextChildNumber,
    babyNickname: newProfile.babyNickname,
    hpht,
    status,
    birthDate: '',
    birthWeightGrams: '',
    createdAt: new Date().toISOString(),
  });
  writePregnanciesRaw(list);
  localStorage.setItem(STORAGE_KEYS.ACTIVE_PREGNANCY_ID, newId);
  await saveProfile(newProfile, newId);

  return {
    id: newId,
    profile: newProfile,
    pregnancies: await getPregnancies(),
  };
}

export async function switchActivePregnancy(pregnancyId) {
  const list = await ensurePregnancyRegistry();
  const target = list.find((p) => p.id === pregnancyId);
  if (!target) return null;
  localStorage.setItem(STORAGE_KEYS.ACTIVE_PREGNANCY_ID, pregnancyId);
  return getProfile(pregnancyId);
}

export async function updatePregnancyMeta(pregnancyId, updates, { syncPostpartum = true } = {}) {
  const list = await ensurePregnancyRegistry();
  const idx = list.findIndex((p) => p.id === pregnancyId);
  if (idx < 0) return list;
  const merged = { ...list[idx], ...updates };
  if (updates.childNumber !== undefined) {
    merged.childNumber = Math.max(1, parseInt(updates.childNumber, 10) || 1);
  }
  list[idx] = merged;
  writePregnanciesRaw(list);

  const prof = await getProfile(pregnancyId);
  if (prof) {
    await saveProfile(
      {
        ...prof,
        childNumber: merged.childNumber,
        babyNickname: merged.babyNickname || '',
        hpht: merged.hpht || prof.hpht,
      },
      pregnancyId
    );
  }

  if (syncPostpartum && merged.status === 'born') {
    const existingPostpartum = readScopedJSON(STORAGE_KEYS.POSTPARTUM_DATA, pregnancyId, null) || {};
    writeScopedJSON(STORAGE_KEYS.POSTPARTUM_DATA, pregnancyId, {
      ...existingPostpartum,
      born: true,
      birthDate: merged.birthDate || existingPostpartum.birthDate || '',
      birthWeightGrams: merged.birthWeightGrams || existingPostpartum.birthWeightGrams || '',
      babyName: existingPostpartum.babyName || merged.babyNickname || '',
      updatedAt: new Date().toISOString(),
    });
  }

  return getPregnancies();
}

export async function deletePregnancy(pregnancyId) {
  const list = await getPregnancies();
  if (list.length <= 1) {
    return { deleted: false, message: 'Minimal harus ada 1 data kehamilan.' };
  }
  PER_PREGNANCY_KEYS.forEach((baseKey) => {
    localStorage.removeItem(scopedKey(baseKey, pregnancyId));
  });
  const remaining = list.filter((p) => p.id !== pregnancyId);
  writePregnanciesRaw(remaining);
  let activeId = getActivePregnancyId();
  if (activeId === pregnancyId) {
    activeId = remaining[0].id;
    localStorage.setItem(STORAGE_KEYS.ACTIVE_PREGNANCY_ID, activeId);
  }
  return { deleted: true, activeId, pregnancies: remaining };
}

// ---- Onboarding ----

export async function isOnboardingDone() {
  return localStorage.getItem(STORAGE_KEYS.ONBOARDING_DONE) === 'true';
}

export async function setOnboardingDone() {
  localStorage.setItem(STORAGE_KEYS.ONBOARDING_DONE, 'true');
}

// ---- Checklist ----

/**
 * Get all completed checklist item IDs.
 * @returns {Promise<string[]>}
 */
export async function getCompletedItems() {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.CHECKLIST));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Toggle a checklist item's completion status.
 * @param {string} itemId
 * @returns {Promise<boolean>} New completion state
 */
export async function toggleChecklistItem(itemId) {
  const completed = await getCompletedItems();
  const index = completed.indexOf(itemId);
  if (index >= 0) {
    completed.splice(index, 1);
  } else {
    completed.push(itemId);
  }
  localStorage.setItem(scopedKey(STORAGE_KEYS.CHECKLIST), JSON.stringify(completed));
  return index < 0; // true if now completed
}

/**
 * Check if a specific item is completed.
 * @param {string} itemId
 * @returns {Promise<boolean>}
 */
export async function isItemCompleted(itemId) {
  const completed = await getCompletedItems();
  return completed.includes(itemId);
}

// ---- USG Status ----

/**
 * Get USG completion status map.
 * @returns {Promise<Object<string, boolean>>}
 */
export async function getUSGStatus() {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.USG_STATUS));
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/**
 * Toggle USG milestone completion.
 * @param {string} usgId
 * @returns {Promise<boolean>} New completion state
 */
export async function toggleUSGStatus(usgId) {
  const status = await getUSGStatus();
  status[usgId] = !status[usgId];
  localStorage.setItem(scopedKey(STORAGE_KEYS.USG_STATUS), JSON.stringify(status));
  return status[usgId];
}

// ---- Hospital Bag (Phase 2) ----

/**
 * Get packed item IDs.
 * @returns {Promise<string[]>}
 */
export async function getHospitalBagItems() {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.HOSPITAL_BAG));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Toggle hospital bag item packed state.
 * @param {string} itemId
 * @returns {Promise<boolean>}
 */
export async function toggleHospitalBagItem(itemId) {
  const items = await getHospitalBagItems();
  const index = items.indexOf(itemId);
  if (index >= 0) {
    items.splice(index, 1);
  } else {
    items.push(itemId);
  }
  localStorage.setItem(scopedKey(STORAGE_KEYS.HOSPITAL_BAG), JSON.stringify(items));
  return index < 0;
}

/**
 * Get custom hospital bag items added by user.
 * @returns {Promise<Array<{ id: string, category: string, text: string }>>}
 */
export async function getCustomBagItems() {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.CUSTOM_BAG_ITEMS));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Add a custom item to the hospital bag.
 * @param {string} category - 'mama' | 'baby' | 'papa'
 * @param {string} text - Item description
 * @param {string} [qty] - Item quantity
 * @param {string} [notes] - Optional item note
 */
export async function addCustomBagItem(category, text, qty = '1 buah', notes = '') {
  const items = await getCustomBagItems();
  const newItem = {
    id: `custom_hb_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    category,
    text,
    qty: qty || '1 buah',
    notes: notes || '',
    isCustom: true,
  };
  items.push(newItem);
  writeScopedJSON(STORAGE_KEYS.CUSTOM_BAG_ITEMS, getActivePregnancyId(), items);
  return newItem;
}

/**
 * Remove a custom item from the hospital bag.
 * @param {string} id
 */
export async function removeCustomBagItem(id) {
  const items = await getCustomBagItems();
  const filtered = items.filter((item) => item.id !== id);
  writeScopedJSON(STORAGE_KEYS.CUSTOM_BAG_ITEMS, getActivePregnancyId(), filtered);

  // Also remove from packed items if present
  const packed = await getHospitalBagItems();
  const filteredPacked = packed.filter((itemId) => itemId !== id);
  writeScopedJSON(STORAGE_KEYS.HOSPITAL_BAG, getActivePregnancyId(), filteredPacked);
  return filtered;
}

/**
 * Get overrides (edited fields + deleted/hidden default item IDs) for Hospital Bag.
 * @returns {Promise<{ edited: Record<string, { title?: string, qty?: string, notes?: string, category?: string }>, hiddenIds: string[] }>}
 */
export async function getHospitalBagOverrides(pregnancyId = getActivePregnancyId()) {
  const saved = readScopedJSON(STORAGE_KEYS.HOSPITAL_BAG_OVERRIDES, pregnancyId, null);
  if (!saved || typeof saved !== 'object') {
    return { edited: {}, hiddenIds: [] };
  }
  return {
    edited: saved.edited && typeof saved.edited === 'object' ? saved.edited : {},
    hiddenIds: Array.isArray(saved.hiddenIds) ? saved.hiddenIds : [],
  };
}

/**
 * Edit any hospital bag item (custom or built-in default).
 */
export async function updateHospitalBagItem(id, updates, isCustom = false) {
  const pid = getActivePregnancyId();
  if (isCustom) {
    const items = await getCustomBagItems();
    const next = items.map((item) =>
      item.id === id
        ? {
            ...item,
            text: updates.title !== undefined ? updates.title : item.text,
            qty: updates.qty !== undefined ? updates.qty : item.qty,
            notes: updates.notes !== undefined ? updates.notes : (item.notes || ''),
            category: updates.category !== undefined ? updates.category : item.category,
          }
        : item,
    );
    writeScopedJSON(STORAGE_KEYS.CUSTOM_BAG_ITEMS, pid, next);
    return { customItems: next, overrides: await getHospitalBagOverrides(pid) };
  }

  const overrides = await getHospitalBagOverrides(pid);
  const nextOverrides = {
    ...overrides,
    edited: {
      ...overrides.edited,
      [id]: {
        ...(overrides.edited[id] || {}),
        ...(updates.title !== undefined ? { title: updates.title } : {}),
        ...(updates.qty !== undefined ? { qty: updates.qty } : {}),
        ...(updates.notes !== undefined ? { notes: updates.notes } : {}),
        ...(updates.category !== undefined ? { category: updates.category } : {}),
      },
    },
  };
  writeScopedJSON(STORAGE_KEYS.HOSPITAL_BAG_OVERRIDES, pid, nextOverrides);
  return { customItems: await getCustomBagItems(), overrides: nextOverrides };
}

/**
 * Delete any hospital bag item (permanently deletes custom; hides default so it can be restored).
 */
export async function deleteHospitalBagItem(id, isCustom = false) {
  const pid = getActivePregnancyId();
  if (isCustom) {
    const customItems = await removeCustomBagItem(id);
    return {
      customItems,
      overrides: await getHospitalBagOverrides(pid),
      packedIds: await getHospitalBagItems(),
    };
  }

  const overrides = await getHospitalBagOverrides(pid);
  const hiddenIds = overrides.hiddenIds.includes(id)
    ? overrides.hiddenIds
    : [...overrides.hiddenIds, id];
  const nextOverrides = { ...overrides, hiddenIds };
  writeScopedJSON(STORAGE_KEYS.HOSPITAL_BAG_OVERRIDES, pid, nextOverrides);

  const packed = await getHospitalBagItems();
  const filteredPacked = packed.filter((itemId) => itemId !== id);
  writeScopedJSON(STORAGE_KEYS.HOSPITAL_BAG, pid, filteredPacked);

  return {
    customItems: await getCustomBagItems(),
    overrides: nextOverrides,
    packedIds: filteredPacked,
  };
}

/**
 * Restore a single hidden default hospital bag item (for Undo).
 */
export async function restoreHospitalBagItem(id) {
  const pid = getActivePregnancyId();
  const overrides = await getHospitalBagOverrides(pid);
  const nextOverrides = {
    ...overrides,
    hiddenIds: overrides.hiddenIds.filter((hiddenId) => hiddenId !== id),
  };
  writeScopedJSON(STORAGE_KEYS.HOSPITAL_BAG_OVERRIDES, pid, nextOverrides);
  return nextOverrides;
}

/**
 * Restore all deleted/hidden default hospital bag items.
 */
export async function restoreHiddenHospitalBagItems() {
  const pid = getActivePregnancyId();
  const overrides = await getHospitalBagOverrides(pid);
  const nextOverrides = { ...overrides, hiddenIds: [] };
  writeScopedJSON(STORAGE_KEYS.HOSPITAL_BAG_OVERRIDES, pid, nextOverrides);
  return nextOverrides;
}

// ---- Doctor Visits Log (Phase 2) ----

/**
 * @typedef {Object} DoctorVisit
 * @property {string} id
 * @property {string} date - YYYY-MM-DD
 * @property {number} week - gestational week
 * @property {string} bloodPressure - e.g. "110/70"
 * @property {string} motherWeight - e.g. "58.5"
 * @property {string} babyWeight - e.g. "1200" or notes
 * @property {string} doctorNotes - observations/prescriptions
 * @property {string} doctorName - doctor's name
 */

/**
 * Get all doctor visit logs.
 * @returns {Promise<DoctorVisit[]>}
 */
export async function getDoctorVisits() {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.DOCTOR_VISITS));
    const visits = raw ? JSON.parse(raw) : [];
    // Sort by date descending (newest first)
    return visits.sort((a, b) => new Date(b.date) - new Date(a.date));
  } catch {
    return [];
  }
}

/**
 * Add a doctor visit record.
 * @param {Omit<DoctorVisit, 'id' | 'createdAt'>} visitData
 */
export async function addDoctorVisit(visitData) {
  const visits = await getDoctorVisits();
  const newVisit = {
    ...visitData,
    id: `visit_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  visits.unshift(newVisit);
  localStorage.setItem(scopedKey(STORAGE_KEYS.DOCTOR_VISITS), JSON.stringify(visits));
  return newVisit;
}

/**
 * Delete a doctor visit record.
 * @param {string} id
 */
export async function deleteDoctorVisit(id) {
  const visits = await getDoctorVisits();
  const filtered = visits.filter((v) => v.id !== id);
  localStorage.setItem(scopedKey(STORAGE_KEYS.DOCTOR_VISITS), JSON.stringify(filtered));
  return filtered;
}

// ---- Doctor Questions (Phase 2) ----

/**
 * @typedef {Object} DoctorQuestion
 * @property {string} id
 * @property {string} text
 * @property {boolean} isAnswered
 * @property {string} note - optional answer or response note
 */

/**
 * Get all questions for doctor.
 * @returns {Promise<DoctorQuestion[]>}
 */
export async function getDoctorQuestions() {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.DOCTOR_QUESTIONS));
    if (!raw) {
      // Default starter questions
      const defaultQuestions = [
        { id: 'q_default_1', text: 'Apakah posisi plasenta aman dan tidak menutupi jalan lahir?', isAnswered: false, note: '' },
        { id: 'q_default_2', text: 'Bagaimana jumlah dan kejernihan air ketuban saat ini?', isAnswered: false, note: '' },
        { id: 'q_default_3', text: 'Apakah vitamin yang dikonsumsi saat ini sudah cukup atau perlu tambahan zat besi/kalsium?', isAnswered: false, note: '' },
      ];
      localStorage.setItem(scopedKey(STORAGE_KEYS.DOCTOR_QUESTIONS), JSON.stringify(defaultQuestions));
      return defaultQuestions;
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

/**
 * Add a new question for doctor.
 * @param {string} text
 */
export async function addDoctorQuestion(text) {
  const questions = await getDoctorQuestions();
  const newQ = {
    id: `q_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    text,
    isAnswered: false,
    note: '',
  };
  questions.unshift(newQ);
  localStorage.setItem(scopedKey(STORAGE_KEYS.DOCTOR_QUESTIONS), JSON.stringify(questions));
  return newQ;
}

/**
 * Toggle question answered status.
 * @param {string} id
 */
export async function toggleDoctorQuestion(id) {
  const questions = await getDoctorQuestions();
  const q = questions.find((item) => item.id === id);
  if (q) {
    q.isAnswered = !q.isAnswered;
    localStorage.setItem(scopedKey(STORAGE_KEYS.DOCTOR_QUESTIONS), JSON.stringify(questions));
  }
  return questions;
}

/**
 * Delete a question.
 * @param {string} id
 */
export async function deleteDoctorQuestion(id) {
  const questions = await getDoctorQuestions();
  const filtered = questions.filter((q) => q.id !== id);
  localStorage.setItem(scopedKey(STORAGE_KEYS.DOCTOR_QUESTIONS), JSON.stringify(filtered));
  return filtered;
}

// ---- Daily Water & Vitamin Log (Phase 2) ----

/**
 * Get daily log for a specific date (YYYY-MM-DD).
 * @param {string} dateStr
 */
export async function getDailyLog(dateStr) {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.DAILY_LOGS));
    const logs = raw ? JSON.parse(raw) : {};
    return logs[dateStr] || { waterGlasses: 0, tookVitamin: false };
  } catch {
    return { waterGlasses: 0, tookVitamin: false };
  }
}

/**
 * Update daily log for a specific date.
 * @param {string} dateStr
 * @param {Partial<{ waterGlasses: number, tookVitamin: boolean }>} updates
 */
export async function updateDailyLog(dateStr, updates) {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.DAILY_LOGS));
    const logs = raw ? JSON.parse(raw) : {};
    const current = logs[dateStr] || { waterGlasses: 0, tookVitamin: false };
    logs[dateStr] = { ...current, ...updates };
    localStorage.setItem(scopedKey(STORAGE_KEYS.DAILY_LOGS), JSON.stringify(logs));
    return logs[dateStr];
  } catch {
    return { waterGlasses: 0, tookVitamin: false };
  }
}

/**
 * Compute cumulative Buku KIA 90-tablet TTD (Tablet Tambah Darah) progress across all logged days.
 */
export async function getTTDStats() {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.DAILY_LOGS));
    const logs = raw ? JSON.parse(raw) : {};
    const count = Object.values(logs).filter((entry) => Boolean(entry?.tookVitamin)).length;
    const target = 90;
    return {
      count,
      target,
      pct: Math.min(100, Math.round((count / target) * 100)),
    };
  } catch {
    return { count: 0, target: 90, pct: 0 };
  }
}

// ---- Supplement Reminders (Suplemen & Vitamin Kehamilan) ----

const SUPPLEMENT_CHANGE_EVENT = 'bumil:supplements-changed';
const DEFAULT_SUPPLEMENT_SETTINGS = { enabled: {}, times: {}, custom: [], stock: {} };

function notifySupplementChange() {
  try {
    window.dispatchEvent(new Event(SUPPLEMENT_CHANGE_EVENT));
  } catch {
    // non-browser context
  }
}

export function getSupplementChangeEventName() {
  return SUPPLEMENT_CHANGE_EVENT;
}

/**
 * Settings shape:
 * {
 *   enabled: { [id]: boolean },
 *   times: { [id]: 'HH:MM' },
 *   custom: [{ id, name, dose, time }],
 *   stock: { [id]: { count: number, unit: string, perDose: number, remindAt: number, updatedAt: string } }
 * }
 */
export async function getSupplementSettings() {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.SUPPLEMENT_SETTINGS));
    const parsed = raw ? JSON.parse(raw) : {};
    return {
      enabled: parsed.enabled && typeof parsed.enabled === 'object' ? parsed.enabled : {},
      times: parsed.times && typeof parsed.times === 'object' ? parsed.times : {},
      custom: Array.isArray(parsed.custom) ? parsed.custom : [],
      stock: parsed.stock && typeof parsed.stock === 'object' ? parsed.stock : {},
      brands: parsed.brands && typeof parsed.brands === 'object' ? parsed.brands : {},
    };
  } catch {
    return { ...DEFAULT_SUPPLEMENT_SETTINGS, stock: {}, brands: {} };
  }
}

export async function saveSupplementSettings(settings) {
  const clean = {
    enabled: settings?.enabled || {},
    times: settings?.times || {},
    custom: Array.isArray(settings?.custom) ? settings.custom : [],
    stock: settings?.stock && typeof settings.stock === 'object' ? settings.stock : {},
    brands: settings?.brands && typeof settings.brands === 'object' ? settings.brands : {},
  };
  localStorage.setItem(scopedKey(STORAGE_KEYS.SUPPLEMENT_SETTINGS), JSON.stringify(clean));
  notifySupplementChange();
  if (!isHydratingFromCloud) {
    markCloudDataDirty();
  }
  return clean;
}

/**
 * Daily supplement log: { 'YYYY-MM-DD': ['folat', 'kalsium'] }.
 * The 'ttd' id is mirrored onto the legacy Buku KIA daily log (tookVitamin)
 * so the 90-tablet counter and the supplement checklist never disagree.
 */
export async function getSupplementLogs() {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.SUPPLEMENT_LOGS));
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export async function getSupplementTakenIds(dateStr) {
  const [logs, daily] = await Promise.all([getSupplementLogs(), getDailyLog(dateStr)]);
  const ids = Array.isArray(logs[dateStr]) ? logs[dateStr].filter((id) => id !== 'ttd') : [];
  if (daily?.tookVitamin) ids.push('ttd');
  return ids;
}

export async function toggleSupplementTaken(dateStr, supplementId) {
  let wasTaken = false;
  if (supplementId === 'ttd') {
    const daily = await getDailyLog(dateStr);
    wasTaken = Boolean(daily?.tookVitamin);
    await updateDailyLog(dateStr, { tookVitamin: !wasTaken });
  } else {
    const logs = await getSupplementLogs();
    const list = Array.isArray(logs[dateStr]) ? [...logs[dateStr]] : [];
    const idx = list.indexOf(supplementId);
    if (idx >= 0) {
      wasTaken = true;
      list.splice(idx, 1);
    } else {
      wasTaken = false;
      list.push(supplementId);
    }
    logs[dateStr] = list;
    localStorage.setItem(scopedKey(STORAGE_KEYS.SUPPLEMENT_LOGS), JSON.stringify(logs));
  }

  // Automatically deduct or restore tracked supplement stock when toggling daily intake
  const settings = await getSupplementSettings();
  const stockEntry = settings.stock?.[supplementId];
  if (stockEntry && typeof stockEntry.count === 'number') {
    const perDose = Math.max(0.5, Number(stockEntry.perDose) || 1);
    const delta = wasTaken ? perDose : -perDose;
    const nextCount = Math.max(0, Math.round((stockEntry.count + delta) * 10) / 10);
    const updatedSettings = {
      ...settings,
      stock: {
        ...settings.stock,
        [supplementId]: {
          ...stockEntry,
          count: nextCount,
          updatedAt: new Date().toISOString(),
        },
      },
    };
    localStorage.setItem(scopedKey(STORAGE_KEYS.SUPPLEMENT_SETTINGS), JSON.stringify(updatedSettings));
  }

  notifySupplementChange();
  return getSupplementTakenIds(dateStr);
}

// ---- Daily Symptom Logs (Pelacak Gejala Harian) ----

export async function getSymptomLogs() {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.SYMPTOM_LOGS));
    const list = raw ? JSON.parse(raw) : [];
    return [...list].sort((a, b) => {
      const dateDiff = String(b.date || '').localeCompare(String(a.date || ''));
      if (dateDiff !== 0) return dateDiff;
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    });
  } catch {
    return [];
  }
}

export async function saveSymptomLog(entry) {
  const logs = await getSymptomLogs();
  const record = {
    ...entry,
    id: entry.id || `sym_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    createdAt: entry.createdAt || new Date().toISOString(),
  };
  const existingIdx = logs.findIndex((item) => item.id === record.id);
  if (existingIdx >= 0) {
    logs[existingIdx] = record;
  } else {
    logs.unshift(record);
  }
  localStorage.setItem(scopedKey(STORAGE_KEYS.SYMPTOM_LOGS), JSON.stringify(logs));
  return record;
}

export async function deleteSymptomLog(id) {
  const logs = await getSymptomLogs();
  const filtered = logs.filter((item) => item.id !== id);
  localStorage.setItem(scopedKey(STORAGE_KEYS.SYMPTOM_LOGS), JSON.stringify(filtered));
  return filtered;
}

// ---- Custom Maternal Healthcare Providers / Faskes Pribadi (Global) ----

const CUSTOM_PROVIDERS_EVENT = 'bumil:providers-changed';

export function getCustomProvidersEventName() {
  return CUSTOM_PROVIDERS_EVENT;
}

function notifyProvidersChange() {
  try {
    window.dispatchEvent(new Event(CUSTOM_PROVIDERS_EVENT));
  } catch {
    // non-browser
  }
}

export async function getCustomProviders() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_PROVIDERS);
    const list = raw ? JSON.parse(raw) : [];
    return [...list].sort((a, b) => Number(Boolean(b.isFavorite)) - Number(Boolean(a.isFavorite)));
  } catch {
    return [];
  }
}

export async function saveCustomProvider(provider) {
  const list = await getCustomProviders();
  const clean = {
    ...provider,
    id: provider.id || `prov_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    isFavorite: Boolean(provider.isFavorite),
    createdAt: provider.createdAt || new Date().toISOString(),
  };
  const idx = list.findIndex((item) => item.id === clean.id);
  if (idx >= 0) {
    list[idx] = clean;
  } else {
    list.unshift(clean);
  }
  localStorage.setItem(STORAGE_KEYS.CUSTOM_PROVIDERS, JSON.stringify(list));
  notifyProvidersChange();
  return list;
}

export async function deleteCustomProvider(id) {
  const list = await getCustomProviders();
  const filtered = list.filter((item) => item.id !== id);
  localStorage.setItem(STORAGE_KEYS.CUSTOM_PROVIDERS, JSON.stringify(filtered));
  notifyProvidersChange();
  return filtered;
}

export async function toggleFavoriteProvider(id) {
  const list = await getCustomProviders();
  const updated = list.map((item) =>
    item.id === id ? { ...item, isFavorite: !item.isFavorite } : item,
  );
  localStorage.setItem(STORAGE_KEYS.CUSTOM_PROVIDERS, JSON.stringify(updated));
  notifyProvidersChange();
  return updated.sort((a, b) => Number(Boolean(b.isFavorite)) - Number(Boolean(a.isFavorite)));
}

// ---- Birth Plan (Rencana Persalinan) ----

export async function getBirthPlan() {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.BIRTH_PLAN));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function saveBirthPlan(plan) {
  const record = {
    ...plan,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(scopedKey(STORAGE_KEYS.BIRTH_PLAN), JSON.stringify(record));
  return record;
}

// ---- Papa Daily Missions ----

export async function getPapaMissions() {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.PAPA_MISSIONS));
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export async function togglePapaMission(dateStr, missionId) {
  const logs = await getPapaMissions();
  const list = Array.isArray(logs[dateStr]) ? [...logs[dateStr]] : [];
  const idx = list.indexOf(missionId);
  if (idx >= 0) list.splice(idx, 1);
  else list.push(missionId);
  logs[dateStr] = list;
  writeScopedJSON(STORAGE_KEYS.PAPA_MISSIONS, getActivePregnancyId(), logs);
  return logs;
}

// ---- Papa Talk-to-Baby Voice Bonding Reminder ----

export async function getPapaVoiceBonding(pregnancyId = getActivePregnancyId()) {
  const saved = readScopedJSON(STORAGE_KEYS.PAPA_VOICE_BONDING, pregnancyId, null);
  if (!saved || typeof saved !== 'object') {
    return { ...DEFAULT_PAPA_VOICE_BONDING, logs: {} };
  }
  return {
    ...DEFAULT_PAPA_VOICE_BONDING,
    ...saved,
    logs: saved.logs && typeof saved.logs === 'object' ? saved.logs : {},
  };
}

export async function savePapaVoiceBonding(updates, pregnancyId = getActivePregnancyId()) {
  const current = await getPapaVoiceBonding(pregnancyId);
  const next = {
    ...current,
    ...updates,
    logs:
      updates?.logs && typeof updates.logs === 'object'
        ? updates.logs
        : current.logs || {},
    updatedAt: new Date().toISOString(),
  };
  writeScopedJSON(STORAGE_KEYS.PAPA_VOICE_BONDING, pregnancyId, next);
  notifyPapaVoiceChange();
  return next;
}

export async function togglePapaVoiceDoneToday(dateStr, promptId = '', pregnancyId = getActivePregnancyId()) {
  const current = await getPapaVoiceBonding(pregnancyId);
  const nextLogs = { ...(current.logs || {}) };
  const wasDone = Boolean(nextLogs[dateStr]?.done || nextLogs[dateStr] === true);
  if (wasDone) {
    delete nextLogs[dateStr];
  } else {
    nextLogs[dateStr] = {
      done: true,
      promptId: promptId || '',
      completedAt: new Date().toISOString(),
    };
  }
  return savePapaVoiceBonding({ logs: nextLogs }, pregnancyId);
}

// ---- Prenatal Yoga Reminder & Activity Logs ----

export async function getYogaActivity(pregnancyId = getActivePregnancyId()) {
  const saved = readScopedJSON(STORAGE_KEYS.YOGA_ACTIVITY, pregnancyId, null);
  if (!saved || typeof saved !== 'object') {
    return {
      ...DEFAULT_YOGA_ACTIVITY,
      reminderDays: [...DEFAULT_YOGA_ACTIVITY.reminderDays],
      dailyPoses: {},
      sessions: [],
    };
  }
  return {
    ...DEFAULT_YOGA_ACTIVITY,
    ...saved,
    reminderDays: Array.isArray(saved.reminderDays)
      ? saved.reminderDays
      : [...DEFAULT_YOGA_ACTIVITY.reminderDays],
    dailyPoses:
      saved.dailyPoses && typeof saved.dailyPoses === 'object' ? saved.dailyPoses : {},
    sessions: Array.isArray(saved.sessions) ? saved.sessions : [],
  };
}

export async function saveYogaActivity(updates, pregnancyId = getActivePregnancyId()) {
  const current = await getYogaActivity(pregnancyId);
  const next = {
    ...current,
    ...updates,
    reminderDays: Array.isArray(updates?.reminderDays)
      ? updates.reminderDays
      : current.reminderDays,
    dailyPoses:
      updates?.dailyPoses && typeof updates.dailyPoses === 'object'
        ? updates.dailyPoses
        : current.dailyPoses,
    sessions: Array.isArray(updates?.sessions) ? updates.sessions : current.sessions,
    updatedAt: new Date().toISOString(),
  };
  writeScopedJSON(STORAGE_KEYS.YOGA_ACTIVITY, pregnancyId, next);
  notifyYogaActivityChange();
  return next;
}

export async function toggleYogaPoseToday(
  dateStr,
  poseId,
  forceDone = null,
  pregnancyId = getActivePregnancyId(),
) {
  const current = await getYogaActivity(pregnancyId);
  const nextDaily = { ...(current.dailyPoses || {}) };
  const existing = Array.isArray(nextDaily[dateStr]) ? [...nextDaily[dateStr]] : [];
  const hasPose = existing.includes(poseId);

  if (forceDone === true) {
    if (!hasPose) existing.push(poseId);
  } else if (forceDone === false) {
    const idx = existing.indexOf(poseId);
    if (idx >= 0) existing.splice(idx, 1);
  } else if (hasPose) {
    existing.splice(existing.indexOf(poseId), 1);
  } else {
    existing.push(poseId);
  }

  nextDaily[dateStr] = existing;
  return saveYogaActivity({ dailyPoses: nextDaily }, pregnancyId);
}

export async function logYogaSession(sessionInput, pregnancyId = getActivePregnancyId()) {
  const current = await getYogaActivity(pregnancyId);
  const newSession = {
    id: `yoga_sess_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    date: sessionInput.date,
    completedAt: new Date().toISOString(),
    durationMin: Math.max(1, Math.min(120, Math.round(Number(sessionInput.durationMin) || 10))),
    poseIds: Array.isArray(sessionInput.poseIds) ? sessionInput.poseIds : [],
    poseNames: Array.isArray(sessionInput.poseNames) ? sessionInput.poseNames : [],
    variation: sessionInput.variation || 'mat',
    feeling: sessionInput.feeling || 'segar',
    note: String(sessionInput.note || '').trim(),
  };
  const nextSessions = [newSession, ...(current.sessions || [])].slice(0, 120);
  return saveYogaActivity({ sessions: nextSessions }, pregnancyId);
}

export async function deleteYogaSession(sessionId, pregnancyId = getActivePregnancyId()) {
  const current = await getYogaActivity(pregnancyId);
  const nextSessions = (current.sessions || []).filter((s) => s.id !== sessionId);
  return saveYogaActivity({ sessions: nextSessions }, pregnancyId);
}

// ---- Pregnancy Knowledge Articles Progress (Read & Bookmarks) ----

export async function getArticleProgress(pregnancyId = getActivePregnancyId()) {
  const saved = readScopedJSON(STORAGE_KEYS.ARTICLE_PROGRESS, pregnancyId, null);
  if (!saved || typeof saved !== 'object') {
    return { readIds: [], bookmarkedIds: [] };
  }
  return {
    readIds: Array.isArray(saved.readIds) ? saved.readIds : [],
    bookmarkedIds: Array.isArray(saved.bookmarkedIds) ? saved.bookmarkedIds : [],
  };
}

export async function toggleArticleRead(articleId, forceRead = null, pregnancyId = getActivePregnancyId()) {
  const current = await getArticleProgress(pregnancyId);
  const exists = current.readIds.includes(articleId);
  let nextReadIds;
  if (forceRead === true) {
    nextReadIds = exists ? current.readIds : [...current.readIds, articleId];
  } else if (forceRead === false) {
    nextReadIds = current.readIds.filter((id) => id !== articleId);
  } else {
    nextReadIds = exists
      ? current.readIds.filter((id) => id !== articleId)
      : [...current.readIds, articleId];
  }
  const next = { ...current, readIds: nextReadIds };
  writeScopedJSON(STORAGE_KEYS.ARTICLE_PROGRESS, pregnancyId, next);
  return next;
}

export async function toggleArticleBookmark(articleId, pregnancyId = getActivePregnancyId()) {
  const current = await getArticleProgress(pregnancyId);
  const exists = current.bookmarkedIds.includes(articleId);
  const nextBookmarkedIds = exists
    ? current.bookmarkedIds.filter((id) => id !== articleId)
    : [...current.bookmarkedIds, articleId];
  const next = { ...current, bookmarkedIds: nextBookmarkedIds };
  writeScopedJSON(STORAGE_KEYS.ARTICLE_PROGRESS, pregnancyId, next);
  return next;
}

// ---- Custom Weekly Checklist & Reminders (Mama & Papa) ----

export async function getCustomWeeklyTasks(pregnancyId = getActivePregnancyId()) {
  const saved = readScopedJSON(STORAGE_KEYS.CUSTOM_WEEKLY_TASKS, pregnancyId, []);
  if (!Array.isArray(saved)) return [];
  return [...saved].sort((a, b) => {
    const weekDiff = (Number(a.week) || 1) - (Number(b.week) || 1);
    if (weekDiff !== 0) return weekDiff;
    const dateDiff = String(a.date || '9999-99-99').localeCompare(String(b.date || '9999-99-99'));
    if (dateDiff !== 0) return dateDiff;
    return String(a.time || '99:99').localeCompare(String(b.time || '99:99'));
  });
}

export async function saveCustomWeeklyTask(task, pregnancyId = getActivePregnancyId()) {
  const list = await getCustomWeeklyTasks(pregnancyId);
  const cleanWeek = Math.max(1, Math.min(40, parseInt(task?.week, 10) || 1));
  const cleanTitle = String(task?.title || '').trim();
  if (!cleanTitle) return list;

  const existingIdx = task?.id ? list.findIndex((item) => item.id === task.id) : -1;
  const nowIso = new Date().toISOString();
  const normalized = {
    id:
      existingIdx >= 0
        ? list[existingIdx].id
        : `cwt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    title: cleanTitle,
    category: task?.category || 'lainnya',
    role: task?.role === 'mama' || task?.role === 'papa' ? task.role : 'both',
    week: cleanWeek,
    priority: task?.priority === 'high' ? 'high' : 'medium',
    date: String(task?.date || '').trim(),
    time: String(task?.time || '').trim(),
    reminderEnabled: Boolean(task?.reminderEnabled && String(task?.time || '').trim()),
    notes: String(task?.notes || '').trim(),
    completed: existingIdx >= 0 ? Boolean(list[existingIdx].completed) : Boolean(task?.completed),
    createdAt: existingIdx >= 0 ? list[existingIdx].createdAt || nowIso : nowIso,
    updatedAt: nowIso,
  };

  if (existingIdx >= 0) {
    list[existingIdx] = normalized;
  } else {
    list.unshift(normalized);
  }

  writeScopedJSON(STORAGE_KEYS.CUSTOM_WEEKLY_TASKS, pregnancyId, list);
  notifyCustomWeeklyTasksChange();
  return getCustomWeeklyTasks(pregnancyId);
}

export async function toggleCustomWeeklyTask(id, pregnancyId = getActivePregnancyId()) {
  const list = await getCustomWeeklyTasks(pregnancyId);
  const next = list.map((item) =>
    item.id === id
      ? { ...item, completed: !item.completed, updatedAt: new Date().toISOString() }
      : item,
  );
  writeScopedJSON(STORAGE_KEYS.CUSTOM_WEEKLY_TASKS, pregnancyId, next);
  notifyCustomWeeklyTasksChange();
  return next;
}

export async function deleteCustomWeeklyTask(id, pregnancyId = getActivePregnancyId()) {
  const list = await getCustomWeeklyTasks(pregnancyId);
  const next = list.filter((item) => item.id !== id);
  writeScopedJSON(STORAGE_KEYS.CUSTOM_WEEKLY_TASKS, pregnancyId, next);
  notifyCustomWeeklyTasksChange();
  return next;
}

// ---- Postpartum & Newborn Mode (Masa Nifas & Bayi Baru Lahir) ----

export async function getPostpartumData() {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.POSTPARTUM_DATA));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function savePostpartumData(data, pregnancyId = getActivePregnancyId()) {
  const record = {
    ...data,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(scopedKey(STORAGE_KEYS.POSTPARTUM_DATA, pregnancyId), JSON.stringify(record));

  if (record.born) {
    await updatePregnancyMeta(
      pregnancyId,
      {
        status: 'born',
        ...(record.birthDate ? { birthDate: record.birthDate } : {}),
        ...(record.birthWeightGrams ? { birthWeightGrams: String(record.birthWeightGrams) } : {}),
        ...(record.babyName ? { babyNickname: String(record.babyName).trim() } : {}),
      },
      { syncPostpartum: false },
    );
  }

  return record;
}

// ---- Supabase Cloud Sync (Phase 3) ----

export async function isCloudConnected() {
  const supabase = getSupabase();
  return !!supabase;
}

export function getLocalCloudSyncMeta() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CLOUD_SYNC_META);
    return raw ? JSON.parse(raw) : { lastUploadedAt: null, lastFetchedAt: null };
  } catch {
    return { lastUploadedAt: null, lastFetchedAt: null };
  }
}

function saveLocalCloudSyncMeta(updates) {
  try {
    const current = getLocalCloudSyncMeta();
    const next = { ...current, ...updates };
    localStorage.setItem(STORAGE_KEYS.CLOUD_SYNC_META, JSON.stringify(next));
    return next;
  } catch {
    return updates;
  }
}

async function safeCountForUser(supabase, tableName, userId) {
  try {
    const { count, error } = await supabase
      .from(tableName)
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId);
    if (error) return null;
    return typeof count === 'number' ? count : 0;
  } catch {
    return null;
  }
}

async function safeLatestUpdatedAt(supabase, tableName, userId) {
  try {
    const { data, error } = await supabase
      .from(tableName)
      .select('updated_at')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false })
      .limit(1);
    if (error || !Array.isArray(data) || data.length === 0) return null;
    return data[0]?.updated_at || null;
  } catch {
    return null;
  }
}

/**
 * Inspect live Supabase cloud status and latest upload/update timestamp for the signed-in account.
 */
export async function getCloudSyncSummary() {
  const localMeta = getLocalCloudSyncMeta();
  const supabase = getSupabase();
  if (!supabase) {
    return { ok: false, hasCloudData: false, localMeta, error: 'Koneksi Supabase belum aktif.' };
  }

  let sessionUser = null;
  try {
    const { data } = await getSession();
    sessionUser = data?.session?.user || null;
  } catch {
    sessionUser = null;
  }

  if (!sessionUser?.id) {
    return {
      ok: false,
      hasCloudData: false,
      localMeta,
      error: 'Masuk dengan akun Supabase untuk melihat status data cloud.',
    };
  }

  const userId = sessionUser.id;

  try {
    const [
      profRes,
      usgCount,
      vitalsCount,
      checklistCount,
      journalsCount,
      dailyLogsCount,
      kicksCount,
      islamicUpdated,
      suppUpdated,
      enhUpdated,
      budgetUpdated,
    ] = await Promise.all([
      supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false }),
      safeCountForUser(supabase, 'usg_records', userId),
      safeCountForUser(supabase, 'maternal_vitals', userId),
      safeCountForUser(supabase, 'checklist_completions', userId),
      safeCountForUser(supabase, 'pregnancy_journals', userId),
      safeCountForUser(supabase, 'daily_logs', userId),
      safeCountForUser(supabase, 'kick_sessions', userId),
      safeLatestUpdatedAt(supabase, 'islamic_progress', userId),
      safeLatestUpdatedAt(supabase, 'supplement_progress', userId),
      safeLatestUpdatedAt(supabase, 'pregnancy_enhancements', userId),
      safeLatestUpdatedAt(supabase, 'labor_budget', userId),
    ]);

    if (profRes.error) {
      return {
        ok: false,
        hasCloudData: false,
        localMeta,
        accountEmail: sessionUser.email || '',
        error: profRes.error.message,
      };
    }

    const profiles = Array.isArray(profRes.data) ? profRes.data : [];
    const timestamps = [
      ...profiles.map((p) => p.updated_at || p.created_at),
      islamicUpdated,
      suppUpdated,
      enhUpdated,
      budgetUpdated,
    ].filter(Boolean);

    const latestCloudUpdatedAt = timestamps.length > 0
      ? timestamps.reduce((latest, cur) => (new Date(cur) > new Date(latest) ? cur : latest))
      : null;

    return {
      ok: true,
      hasCloudData: profiles.length > 0,
      accountEmail: sessionUser.email || '',
      latestCloudUpdatedAt,
      localMeta,
      profiles: profiles.map((p) => ({
        pregnancyId: p.pregnancy_id || DEFAULT_PREGNANCY_ID,
        childNumber: p.child_number || 1,
        babyNickname: p.baby_nickname || '',
        mamaName: p.mama_name || 'Mama',
        papaName: p.papa_name || 'Papa',
        updatedAt: p.updated_at || p.created_at || null,
      })),
      counts: {
        pregnancies: profiles.length,
        usg: usgCount ?? 0,
        vitals: vitalsCount ?? 0,
        checklist: checklistCount ?? 0,
        journals: journalsCount ?? 0,
        dailyLogs: dailyLogsCount ?? 0,
        kicks: kicksCount ?? 0,
      },
      error: null,
    };
  } catch (err) {
    return {
      ok: false,
      hasCloudData: false,
      localMeta,
      accountEmail: sessionUser.email || '',
      error: err?.message || 'Gagal memeriksa status cloud.',
    };
  }
}

function assertNoSupabaseError(response, tableName) {
  if (response?.error) {
    throw new Error(`[${tableName}] ${response.error.message}`);
  }
  return response?.data;
}

function groupRowsByPregnancy(rows) {
  const grouped = {};
  (rows || []).forEach((row) => {
    const pid = row.pregnancy_id || DEFAULT_PREGNANCY_ID;
    if (!grouped[pid]) grouped[pid] = [];
    grouped[pid].push(row);
  });
  return grouped;
}

const ALL_PREGNANCY_SCOPED_TABLES = [
  'profiles',
  'checklist_completions',
  'usg_completions',
  'hospital_bag_completions',
  'custom_bag_items',
  'doctor_visits',
  'doctor_questions',
  'daily_logs',
  'kick_sessions',
  'contraction_records',
  'labor_budget',
  'usg_records',
  'maternal_vitals',
  'islamic_progress',
  'pregnancy_journals',
  'supplement_progress',
  'pregnancy_enhancements',
];

export async function syncLocalToSupabase() {
  const supabase = getSupabase();
  if (!supabase) {
    return { success: false, message: 'Koneksi Supabase belum aktif. Pastikan backend Supabase terhubung.' };
  }

  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return {
      success: false,
      message: 'Sinkronisasi cloud hanya tersedia untuk akun yang login. Mode Tamu menyimpan data secara lokal di perangkat ini.',
    };
  }

  const activePregnancyId = getActivePregnancyId();
  const pregnanciesMeta = await getPregnancies();
  const pregnanciesToSync =
    pregnanciesMeta.length > 0 ? pregnanciesMeta : [{ id: activePregnancyId }];
  const localPregnancyIds = new Set(pregnanciesToSync.map((p) => p.id));
  const customProviders = await getCustomProviders();
  const nowIso = new Date().toISOString();

  try {
    // Clean up cloud rows belonging to pregnancies that were deleted locally
    const existingCloudProfiles = assertNoSupabaseError(
      await supabase.from('profiles').select('pregnancy_id').eq('user_id', userId),
      'profiles',
    );
    const removedIds = (existingCloudProfiles || [])
      .map((r) => r.pregnancy_id || DEFAULT_PREGNANCY_ID)
      .filter((pid) => !localPregnancyIds.has(pid));

    for (const removedPid of removedIds) {
      for (const tableName of ALL_PREGNANCY_SCOPED_TABLES) {
        try {
          await supabase
            .from(tableName)
            .delete()
            .eq('user_id', userId)
            .eq('pregnancy_id', removedPid);
        } catch {
          // Ignore optional tables that may not exist yet
        }
      }
    }

    for (const preg of pregnanciesToSync) {
      const pid = preg.id;

      // 1. Sync Profile (per pregnancy)
      const profile = await getProfile(pid);
      if (profile && profile.hpht) {
        assertNoSupabaseError(
          await supabase.from('profiles').upsert({
            user_id: userId,
            pregnancy_id: pid,
            mama_name: profile.mamaName || 'Mama',
            papa_name: profile.papaName || 'Papa',
            child_number: profile.childNumber || 1,
            baby_nickname: profile.babyNickname || '',
            pregnancies_meta: pregnanciesMeta,
            hpht: profile.hpht,
            insurance_type: profile.insuranceType || 'bpjs',
            hospital_name: profile.hospitalName || '',
            hospital_address: profile.hospitalAddress || '',
            doctor_name: profile.doctorName || '',
            papa_whatsapp: profile.papaWhatsapp || '',
            p4k_data: profile.p4k || {},
            clinical_context: profile.clinicalContext || {},
            height_cm: profile.heightCm ? parseFloat(profile.heightCm) : null,
            pre_pregnancy_weight: profile.prePregnancyWeight ? parseFloat(profile.prePregnancyWeight) : null,
            updated_at: nowIso,
          }, { onConflict: 'user_id,pregnancy_id' }),
          'profiles',
        );
      }

      // 2. Sync Weekly Checklist (clean replace so unchecked items are removed)
      const completed = readScopedJSON(STORAGE_KEYS.CHECKLIST, pid, []);
      assertNoSupabaseError(
        await supabase.from('checklist_completions').delete().eq('user_id', userId).eq('pregnancy_id', pid),
        'checklist_completions',
      );
      if (Array.isArray(completed) && completed.length > 0) {
        const records = [...new Set(completed)].map((itemId) => ({
          user_id: userId,
          pregnancy_id: pid,
          item_id: itemId,
        }));
        assertNoSupabaseError(
          await supabase.from('checklist_completions').insert(records),
          'checklist_completions',
        );
      }

      // 3. Sync USG Milestones (clean replace so unchecked items are removed)
      const usgStatus = readScopedJSON(STORAGE_KEYS.USG_STATUS, pid, {});
      const usgCompleted = Object.entries(usgStatus || {}).filter(([, done]) => done).map(([id]) => id);
      assertNoSupabaseError(
        await supabase.from('usg_completions').delete().eq('user_id', userId).eq('pregnancy_id', pid),
        'usg_completions',
      );
      if (usgCompleted.length > 0) {
        const records = usgCompleted.map((usgId) => ({
          user_id: userId,
          pregnancy_id: pid,
          usg_id: usgId,
        }));
        assertNoSupabaseError(
          await supabase.from('usg_completions').insert(records),
          'usg_completions',
        );
      }

      // 4. Sync Hospital Bag Packed Status (clean replace)
      const bagPacked = readScopedJSON(STORAGE_KEYS.HOSPITAL_BAG, pid, []);
      assertNoSupabaseError(
        await supabase.from('hospital_bag_completions').delete().eq('user_id', userId).eq('pregnancy_id', pid),
        'hospital_bag_completions',
      );
      if (Array.isArray(bagPacked) && bagPacked.length > 0) {
        const records = [...new Set(bagPacked)].map((itemId) => ({
          user_id: userId,
          pregnancy_id: pid,
          item_id: itemId,
        }));
        assertNoSupabaseError(
          await supabase.from('hospital_bag_completions').insert(records),
          'hospital_bag_completions',
        );
      }

      // 5. Sync Custom Bag Items (clean replace, preserving qty)
      const customBag = readScopedJSON(STORAGE_KEYS.CUSTOM_BAG_ITEMS, pid, []);
      assertNoSupabaseError(
        await supabase.from('custom_bag_items').delete().eq('user_id', userId).eq('pregnancy_id', pid),
        'custom_bag_items',
      );
      if (Array.isArray(customBag) && customBag.length > 0) {
        const records = customBag.map((ci) => ({
          user_id: userId,
          pregnancy_id: pid,
          category: ci.category,
          title: ci.text,
          qty: ci.qty || '1 buah',
        }));
        assertNoSupabaseError(
          await supabase.from('custom_bag_items').insert(records),
          'custom_bag_items',
        );
      }

      // 6. Sync Doctor Visits (clean replace)
      const visits = readScopedJSON(STORAGE_KEYS.DOCTOR_VISITS, pid, []);
      assertNoSupabaseError(
        await supabase.from('doctor_visits').delete().eq('user_id', userId).eq('pregnancy_id', pid),
        'doctor_visits',
      );
      if (Array.isArray(visits) && visits.length > 0) {
        const records = visits.map((v) => ({
          user_id: userId,
          pregnancy_id: pid,
          date: v.date,
          week: v.week,
          blood_pressure: v.bloodPressure,
          mother_weight: v.motherWeight,
          baby_weight: v.babyWeight,
          doctor_notes: v.doctorNotes,
          doctor_name: v.doctorName,
        }));
        assertNoSupabaseError(
          await supabase.from('doctor_visits').insert(records),
          'doctor_visits',
        );
      }

      // 7. Sync Doctor Questions (clean replace)
      const questions = readScopedJSON(STORAGE_KEYS.DOCTOR_QUESTIONS, pid, []);
      assertNoSupabaseError(
        await supabase.from('doctor_questions').delete().eq('user_id', userId).eq('pregnancy_id', pid),
        'doctor_questions',
      );
      if (Array.isArray(questions) && questions.length > 0) {
        const records = questions.map((q) => ({
          user_id: userId,
          pregnancy_id: pid,
          text: q.text,
          is_answered: q.isAnswered,
          note: q.note || '',
        }));
        assertNoSupabaseError(
          await supabase.from('doctor_questions').insert(records),
          'doctor_questions',
        );
      }

      // 8. Sync Daily Logs (Hydration & Vitamin)
      const dailyLogs = readScopedJSON(STORAGE_KEYS.DAILY_LOGS, pid, {});
      const dailyEntries = Object.entries(dailyLogs || {});
      assertNoSupabaseError(
        await supabase.from('daily_logs').delete().eq('user_id', userId).eq('pregnancy_id', pid),
        'daily_logs',
      );
      if (dailyEntries.length > 0) {
        const records = dailyEntries.map(([date, val]) => ({
          user_id: userId,
          pregnancy_id: pid,
          date,
          water_glasses: val.waterGlasses || 0,
          took_vitamin: !!val.tookVitamin,
        }));
        assertNoSupabaseError(
          await supabase.from('daily_logs').insert(records),
          'daily_logs',
        );
      }

      // 9. Sync Kick Sessions (Cardiff 10)
      const kickSessions = readScopedJSON(STORAGE_KEYS.KICK_SESSIONS, pid, []);
      assertNoSupabaseError(
        await supabase.from('kick_sessions').delete().eq('user_id', userId).eq('pregnancy_id', pid),
        'kick_sessions',
      );
      if (Array.isArray(kickSessions) && kickSessions.length > 0) {
        const records = kickSessions.map((k) => ({
          user_id: userId,
          pregnancy_id: pid,
          date: k.date,
          kicks: k.kicks,
          duration_seconds: k.durationSeconds || 0,
          notes: k.notes || '',
          created_at: k.createdAt || nowIso,
        }));
        assertNoSupabaseError(
          await supabase.from('kick_sessions').insert(records),
          'kick_sessions',
        );
      }

      // 10. Sync Contraction Records (5-1-1)
      const contractions = readScopedJSON(STORAGE_KEYS.CONTRACTION_RECORDS, pid, []);
      assertNoSupabaseError(
        await supabase.from('contraction_records').delete().eq('user_id', userId).eq('pregnancy_id', pid),
        'contraction_records',
      );
      if (Array.isArray(contractions) && contractions.length > 0) {
        const records = contractions.map((c) => ({
          user_id: userId,
          pregnancy_id: pid,
          start_time: c.startTime,
          duration_seconds: c.durationSeconds,
          interval_minutes: c.intervalMinutes,
          intensity: c.intensity || 'sedang',
        }));
        assertNoSupabaseError(
          await supabase.from('contraction_records').insert(records),
          'contraction_records',
        );
      }

      // 11. Sync Labor Budget
      const laborBudget = readScopedJSON(STORAGE_KEYS.LABOR_BUDGET, pid, { currentSavings: 0, targetOverride: null });
      assertNoSupabaseError(
        await supabase.from('labor_budget').upsert({
          user_id: userId,
          pregnancy_id: pid,
          current_savings: laborBudget?.currentSavings || 0,
          target_override: laborBudget?.targetOverride || null,
          updated_at: nowIso,
        }, { onConflict: 'user_id,pregnancy_id' }),
        'labor_budget',
      );

      // 12. Sync USG Records (Biometri Janin)
      const usgRecords = readScopedJSON(STORAGE_KEYS.USG_RECORDS, pid, []);
      assertNoSupabaseError(
        await supabase.from('usg_records').delete().eq('user_id', userId).eq('pregnancy_id', pid),
        'usg_records',
      );
      if (Array.isArray(usgRecords) && usgRecords.length > 0) {
        const records = usgRecords.map((u) => ({
          user_id: userId,
          pregnancy_id: pid,
          date: u.date,
          week: u.week,
          doctor_name: u.doctorName || '',
          clinic_name: u.clinicName || '',
          crl: u.crl ? parseFloat(u.crl) : null,
          bpd: u.bpd ? parseFloat(u.bpd) : null,
          hc: u.hc ? parseFloat(u.hc) : null,
          ac: u.ac ? parseFloat(u.ac) : null,
          fl: u.fl ? parseFloat(u.fl) : null,
          efw: u.efw ? parseInt(u.efw, 10) : null,
          djj: u.djj ? parseInt(u.djj, 10) : null,
          afi: u.afi ? parseFloat(u.afi) : null,
          placenta: u.placenta || '',
          placenta_grade: u.placentaGrade || '',
          presentation: u.presentation || '',
          gender: u.gender || '',
          ga_usg_weeks: u.gaUsgWeeks ? parseInt(u.gaUsgWeeks, 10) : null,
          ga_usg_days: u.gaUsgDays !== '' && u.gaUsgDays !== null && u.gaUsgDays !== undefined ? parseInt(u.gaUsgDays, 10) : null,
          edd_usg: u.eddUsg || null,
          image_path: u.imagePath || '',
          ai_summary: u.aiSummary || '',
          notes: u.notes || '',
          created_at: u.createdAt || nowIso,
        }));
        assertNoSupabaseError(
          await supabase.from('usg_records').insert(records),
          'usg_records',
        );
      }

      // 13. Sync Maternal Vitals (Buku KIA)
      const vitals = readScopedJSON(STORAGE_KEYS.MATERNAL_VITALS, pid, []);
      assertNoSupabaseError(
        await supabase.from('maternal_vitals').delete().eq('user_id', userId).eq('pregnancy_id', pid),
        'maternal_vitals',
      );
      if (Array.isArray(vitals) && vitals.length > 0) {
        const records = vitals.map((v) => ({
          user_id: userId,
          pregnancy_id: pid,
          date: v.date,
          week: v.week,
          systolic: v.systolic ? parseInt(v.systolic, 10) : null,
          diastolic: v.diastolic ? parseInt(v.diastolic, 10) : null,
          weight: v.weight ? parseFloat(v.weight) : null,
          lila: v.lila ? parseFloat(v.lila) : null,
          hemoglobin: v.hemoglobin ? parseFloat(v.hemoglobin) : null,
          blood_sugar: v.bloodSugar ? parseInt(v.bloodSugar, 10) : null,
          symptoms: v.symptoms || '',
          notes: v.notes || '',
          created_at: v.createdAt || nowIso,
        }));
        assertNoSupabaseError(
          await supabase.from('maternal_vitals').insert(records),
          'maternal_vitals',
        );
      }

      // 14. Sync Islamic Progress (Target Harian & Pustaka per kehamilan)
      const islamicDaily = readScopedJSON(STORAGE_KEYS.ISLAMIC_DAILY, pid, {});
      const islamicLibrary = readScopedJSON(STORAGE_KEYS.ISLAMIC_LIBRARY, pid, []);
      assertNoSupabaseError(
        await supabase.from('islamic_progress').upsert({
          user_id: userId,
          pregnancy_id: pid,
          daily_logs: islamicDaily,
          library_done: islamicLibrary,
          updated_at: nowIso,
        }, { onConflict: 'user_id,pregnancy_id' }),
        'islamic_progress',
      );

      // 15. Sync Pregnancy Journals (clean replace)
      const journals = readScopedJSON(STORAGE_KEYS.JOURNAL_ENTRIES, pid, []);
      assertNoSupabaseError(
        await supabase
          .from('pregnancy_journals')
          .delete()
          .eq('user_id', userId)
          .eq('pregnancy_id', pid),
        'pregnancy_journals',
      );
      if (Array.isArray(journals) && journals.length > 0) {
        const records = journals.map((j) => ({
          user_id: userId,
          pregnancy_id: pid,
          date: j.date,
          week: parseInt(j.week, 10) || 1,
          day: parseInt(j.day, 10) || 0,
          trimester: parseInt(j.trimester, 10) || 1,
          mood: j.mood || 'tenang',
          title: j.title || '',
          content: j.content || '',
          gratitude: j.gratitude || '',
          prayer: j.prayer || '',
          created_at: j.createdAt || nowIso,
        }));
        assertNoSupabaseError(
          await supabase.from('pregnancy_journals').insert(records),
          'pregnancy_journals',
        );
      }

      // 16. Sync Supplement Reminders (non-fatal when table not migrated yet)
      try {
        const supplementLogs = readScopedJSON(STORAGE_KEYS.SUPPLEMENT_LOGS, pid, {});
        const supplementSettings = readScopedJSON(STORAGE_KEYS.SUPPLEMENT_SETTINGS, pid, DEFAULT_SUPPLEMENT_SETTINGS);
        const { error: supplementError } = await supabase.from('supplement_progress').upsert({
          user_id: userId,
          pregnancy_id: pid,
          daily_logs: supplementLogs,
          settings: supplementSettings,
          updated_at: nowIso,
        }, { onConflict: 'user_id,pregnancy_id' });
        if (supplementError) {
          console.warn('[supplement_progress] sync skipped:', supplementError.message);
        }
      } catch (supplementErr) {
        console.warn('[supplement_progress] sync skipped:', supplementErr);
      }

      // 17. Sync Pregnancy Enhancements (Symptoms, Birth Plan, Papa Missions, Voice Bonding, Custom Weekly Tasks, Postpartum, Custom Providers)
      try {
        const symptomLogs = readScopedJSON(STORAGE_KEYS.SYMPTOM_LOGS, pid, []);
        const birthPlan = readScopedJSON(STORAGE_KEYS.BIRTH_PLAN, pid, null);
        const papaMissions = readScopedJSON(STORAGE_KEYS.PAPA_MISSIONS, pid, {});
        const papaVoiceBonding = readScopedJSON(STORAGE_KEYS.PAPA_VOICE_BONDING, pid, null);
        const customWeeklyTasks = readScopedJSON(STORAGE_KEYS.CUSTOM_WEEKLY_TASKS, pid, []);
        const hospitalBagOverrides = readScopedJSON(STORAGE_KEYS.HOSPITAL_BAG_OVERRIDES, pid, null);
        const yogaActivity = readScopedJSON(STORAGE_KEYS.YOGA_ACTIVITY, pid, null);
        const articleProgress = readScopedJSON(STORAGE_KEYS.ARTICLE_PROGRESS, pid, null);
        const postpartumData = readScopedJSON(STORAGE_KEYS.POSTPARTUM_DATA, pid, null);
        const packedPapaMissions = {
          ...(papaMissions && typeof papaMissions === 'object' ? papaMissions : {}),
          ...(papaVoiceBonding ? { _voiceBonding: papaVoiceBonding } : {}),
          ...(Array.isArray(customWeeklyTasks) ? { _customWeeklyTasks: customWeeklyTasks } : {}),
          ...(hospitalBagOverrides ? { _hospitalBagOverrides: hospitalBagOverrides } : {}),
          ...(yogaActivity ? { _yogaActivity: yogaActivity } : {}),
          ...(articleProgress ? { _articleProgress: articleProgress } : {}),
        };
        const { error: enhError } = await supabase.from('pregnancy_enhancements').upsert({
          user_id: userId,
          pregnancy_id: pid,
          symptom_logs: symptomLogs,
          birth_plan: birthPlan || {},
          papa_missions: packedPapaMissions,
          postpartum_data: postpartumData || {},
          custom_providers: customProviders,
          updated_at: nowIso,
        }, { onConflict: 'user_id,pregnancy_id' });
        if (enhError) {
          console.warn('[pregnancy_enhancements] sync skipped:', enhError.message);
        }
      } catch (enhErr) {
        console.warn('[pregnancy_enhancements] sync skipped:', enhErr);
      }
    }

    saveLocalCloudSyncMeta({
      lastUploadedAt: nowIso,
      lastUploadedPregnancies: pregnanciesToSync.length,
    });
    clearPendingCloudChanges();

    return {
      success: true,
      uploadedAt: nowIso,
      message: `Seluruh data lokal (${pregnanciesToSync.length} kehamilan) & progres medis berhasil disinkronkan ke cloud Supabase!`,
    };
  } catch (err) {
    return {
      success: false,
      message: `Gagal sinkronisasi ke cloud: ${err.message}`,
    };
  }
}

export async function fetchSupabaseToLocal() {
  const supabase = getSupabase();
  if (!supabase) {
    return { success: false, message: 'Koneksi Supabase belum aktif.' };
  }

  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return {
      success: false,
      message: 'Sinkronisasi cloud hanya tersedia untuk akun yang login. Mode Tamu menyimpan data secara lokal di perangkat ini.',
    };
  }

  isHydratingFromCloud = true;
  try {
    // 1. Fetch all Profiles (across all pregnancies for this account)
    const profRows = assertNoSupabaseError(
      await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false }),
      'profiles',
    );

    const restoredPregnancyIds = new Set();
    let latestMeta = [];

    if (!Array.isArray(profRows) || profRows.length === 0) {
      return {
        success: true,
        hasProfile: false,
        message: 'Belum ada data profil tersimpan di cloud untuk akun ini.',
      };
    }

    const metaSource = profRows.find((r) => Array.isArray(r.pregnancies_meta) && r.pregnancies_meta.length > 0);
    if (metaSource) {
      latestMeta = [...metaSource.pregnancies_meta];
      writePregnanciesRaw(latestMeta);
      latestMeta.forEach((m) => {
        if (m?.id) restoredPregnancyIds.add(m.id);
      });
    }

    for (const profData of profRows) {
      const pid = profData.pregnancy_id || DEFAULT_PREGNANCY_ID;
      restoredPregnancyIds.add(pid);
      const existingLocal = await getProfile(pid);
      await saveProfile(
        {
          mamaName: profData.mama_name,
          papaName: profData.papa_name,
          childNumber: profData.child_number || 1,
          babyNickname: profData.baby_nickname || '',
          avatars: existingLocal?.avatars || {},
          hpht: profData.hpht,
          insuranceType: profData.insurance_type,
          hospitalName: profData.hospital_name,
          hospitalAddress: profData.hospital_address,
          doctorName: profData.doctor_name,
          papaWhatsapp: profData.papa_whatsapp || '',
          p4k: profData.p4k_data || {},
          clinicalContext: profData.clinical_context || {},
          heightCm: profData.height_cm || null,
          prePregnancyWeight: profData.pre_pregnancy_weight || null,
        },
        pid,
      );
    }

    await setOnboardingDone();

    if (restoredPregnancyIds.size === 0) {
      restoredPregnancyIds.add(getActivePregnancyId());
    }
    const targetPids = [...restoredPregnancyIds];

    // Ensure active pregnancy points to a valid restored pregnancy
    const currentActive = getActivePregnancyId();
    if (!restoredPregnancyIds.has(currentActive) && targetPids.length > 0) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_PREGNANCY_ID, targetPids[0]);
    }

    // 2. Fetch Checklist
    const checkData = assertNoSupabaseError(
      await supabase.from('checklist_completions').select('*').eq('user_id', userId),
      'checklist_completions',
    );
    const checkByPid = groupRowsByPregnancy(checkData);
    targetPids.forEach((pid) => {
      const ids = (checkByPid[pid] || []).map((r) => r.item_id);
      writeScopedJSON(STORAGE_KEYS.CHECKLIST, pid, ids);
    });

    // 3. Fetch USG Milestones
    const usgData = assertNoSupabaseError(
      await supabase.from('usg_completions').select('*').eq('user_id', userId),
      'usg_completions',
    );
    const usgByPid = groupRowsByPregnancy(usgData);
    targetPids.forEach((pid) => {
      const usgMap = {};
      (usgByPid[pid] || []).forEach((r) => { usgMap[r.usg_id] = true; });
      writeScopedJSON(STORAGE_KEYS.USG_STATUS, pid, usgMap);
    });

    // 4. Fetch Hospital Bag
    const bagData = assertNoSupabaseError(
      await supabase.from('hospital_bag_completions').select('*').eq('user_id', userId),
      'hospital_bag_completions',
    );
    const bagByPid = groupRowsByPregnancy(bagData);
    targetPids.forEach((pid) => {
      const ids = (bagByPid[pid] || []).map((r) => r.item_id);
      writeScopedJSON(STORAGE_KEYS.HOSPITAL_BAG, pid, ids);
    });

    // 5. Fetch Custom Bag Items (preserving qty)
    const customBagData = assertNoSupabaseError(
      await supabase.from('custom_bag_items').select('*').eq('user_id', userId),
      'custom_bag_items',
    );
    const customBagByPid = groupRowsByPregnancy(customBagData);
    targetPids.forEach((pid) => {
      const formattedBag = (customBagByPid[pid] || []).map((ci) => ({
        id: ci.id || `custom_hb_${Date.now()}`,
        category: ci.category,
        text: ci.title,
        qty: ci.qty || '1 buah',
        isCustom: true,
      }));
      writeScopedJSON(STORAGE_KEYS.CUSTOM_BAG_ITEMS, pid, formattedBag);
    });

    // 6. Fetch Doctor Visits
    const visitData = assertNoSupabaseError(
      await supabase.from('doctor_visits').select('*').eq('user_id', userId).order('date', { ascending: false }),
      'doctor_visits',
    );
    const visitsByPid = groupRowsByPregnancy(visitData);
    targetPids.forEach((pid) => {
      const formatted = (visitsByPid[pid] || []).map((v) => ({
        id: v.id,
        date: v.date,
        week: v.week,
        bloodPressure: v.blood_pressure,
        motherWeight: v.mother_weight,
        babyWeight: v.baby_weight,
        doctorNotes: v.doctor_notes,
        doctorName: v.doctor_name,
      }));
      writeScopedJSON(STORAGE_KEYS.DOCTOR_VISITS, pid, formatted);
    });

    // 7. Fetch Doctor Questions
    const qData = assertNoSupabaseError(
      await supabase.from('doctor_questions').select('*').eq('user_id', userId),
      'doctor_questions',
    );
    const qByPid = groupRowsByPregnancy(qData);
    targetPids.forEach((pid) => {
      const formattedQ = (qByPid[pid] || []).map((q) => ({
        id: q.id || `q_${Date.now()}`,
        text: q.text,
        isAnswered: q.is_answered,
        note: q.note || '',
      }));
      writeScopedJSON(STORAGE_KEYS.DOCTOR_QUESTIONS, pid, formattedQ);
    });

    // 8. Fetch Daily Logs
    const dailyData = assertNoSupabaseError(
      await supabase.from('daily_logs').select('*').eq('user_id', userId),
      'daily_logs',
    );
    const dailyByPid = groupRowsByPregnancy(dailyData);
    targetPids.forEach((pid) => {
      const dailyMap = {};
      (dailyByPid[pid] || []).forEach((row) => {
        dailyMap[row.date] = {
          waterGlasses: row.water_glasses || 0,
          tookVitamin: !!row.took_vitamin,
        };
      });
      writeScopedJSON(STORAGE_KEYS.DAILY_LOGS, pid, dailyMap);
    });

    // 9. Fetch Kick Sessions
    const kickData = assertNoSupabaseError(
      await supabase.from('kick_sessions').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
      'kick_sessions',
    );
    const kickByPid = groupRowsByPregnancy(kickData);
    targetPids.forEach((pid) => {
      const formatted = (kickByPid[pid] || []).map((k) => ({
        id: k.id || `kick_${Date.now()}`,
        date: k.date,
        kicks: k.kicks,
        durationSeconds: k.duration_seconds,
        notes: k.notes,
        createdAt: k.created_at,
      }));
      writeScopedJSON(STORAGE_KEYS.KICK_SESSIONS, pid, formatted);
    });

    // 10. Fetch Contraction Records
    const contData = assertNoSupabaseError(
      await supabase.from('contraction_records').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
      'contraction_records',
    );
    const contByPid = groupRowsByPregnancy(contData);
    targetPids.forEach((pid) => {
      const formatted = (contByPid[pid] || []).map((c) => ({
        id: c.id || `cont_${Date.now()}`,
        startTime: c.start_time,
        durationSeconds: c.duration_seconds,
        intervalMinutes: c.interval_minutes,
        intensity: c.intensity,
      }));
      writeScopedJSON(STORAGE_KEYS.CONTRACTION_RECORDS, pid, formatted);
    });

    // 11. Fetch Labor Budget
    const budgetData = assertNoSupabaseError(
      await supabase.from('labor_budget').select('*').eq('user_id', userId),
      'labor_budget',
    );
    const budgetByPid = groupRowsByPregnancy(budgetData);
    targetPids.forEach((pid) => {
      const row = (budgetByPid[pid] || [])[0];
      if (row) {
        writeScopedJSON(STORAGE_KEYS.LABOR_BUDGET, pid, {
          currentSavings: row.current_savings || 0,
          targetOverride: row.target_override || null,
        });
      }
    });

    // 12. Fetch USG Records
    const usgRecData = assertNoSupabaseError(
      await supabase.from('usg_records').select('*').eq('user_id', userId).order('date', { ascending: false }),
      'usg_records',
    );
    const usgRecByPid = groupRowsByPregnancy(usgRecData);
    targetPids.forEach((pid) => {
      const formatted = (usgRecByPid[pid] || []).map((u) => ({
        id: u.id,
        date: u.date,
        week: u.week,
        doctorName: u.doctor_name,
        clinicName: u.clinic_name,
        crl: u.crl,
        bpd: u.bpd,
        hc: u.hc,
        ac: u.ac,
        fl: u.fl,
        efw: u.efw,
        djj: u.djj,
        afi: u.afi,
        placenta: u.placenta,
        placentaGrade: u.placenta_grade || '',
        presentation: u.presentation || '',
        gender: u.gender,
        gaUsgWeeks: u.ga_usg_weeks ?? '',
        gaUsgDays: u.ga_usg_days ?? '',
        eddUsg: u.edd_usg || '',
        imagePath: u.image_path || '',
        aiSummary: u.ai_summary || '',
        notes: u.notes,
        createdAt: u.created_at,
      }));
      writeScopedJSON(STORAGE_KEYS.USG_RECORDS, pid, formatted);
    });

    // 13. Fetch Maternal Vitals
    const vitalData = assertNoSupabaseError(
      await supabase.from('maternal_vitals').select('*').eq('user_id', userId).order('date', { ascending: false }),
      'maternal_vitals',
    );
    const vitalByPid = groupRowsByPregnancy(vitalData);
    targetPids.forEach((pid) => {
      const formatted = (vitalByPid[pid] || []).map((v) => ({
        id: v.id,
        date: v.date,
        week: v.week,
        systolic: v.systolic,
        diastolic: v.diastolic,
        weight: v.weight,
        lila: v.lila,
        hemoglobin: v.hemoglobin,
        bloodSugar: v.blood_sugar,
        symptoms: v.symptoms,
        notes: v.notes,
        createdAt: v.created_at,
      }));
      writeScopedJSON(STORAGE_KEYS.MATERNAL_VITALS, pid, formatted);
    });

    // 14. Fetch Islamic Progress
    const islamicRows = assertNoSupabaseError(
      await supabase.from('islamic_progress').select('*').eq('user_id', userId),
      'islamic_progress',
    );
    const islamicByPid = groupRowsByPregnancy(islamicRows);
    targetPids.forEach((pid) => {
      const islamicData = (islamicByPid[pid] || [])[0];
      if (islamicData) {
        if (islamicData.daily_logs) {
          writeScopedJSON(STORAGE_KEYS.ISLAMIC_DAILY, pid, islamicData.daily_logs);
        }
        if (Array.isArray(islamicData.library_done)) {
          writeScopedJSON(STORAGE_KEYS.ISLAMIC_LIBRARY, pid, islamicData.library_done);
        }
      }
    });

    // 15. Fetch Pregnancy Journals
    const journalRows = assertNoSupabaseError(
      await supabase
        .from('pregnancy_journals')
        .select('*')
        .eq('user_id', userId)
        .order('date', { ascending: false }),
      'pregnancy_journals',
    );
    const journalByPid = groupRowsByPregnancy(journalRows);
    targetPids.forEach((pid) => {
      const formatted = (journalByPid[pid] || []).map((j) => ({
        id: j.id,
        date: j.date,
        week: j.week,
        day: j.day || 0,
        trimester: j.trimester || 1,
        mood: j.mood || 'tenang',
        title: j.title || '',
        content: j.content,
        gratitude: j.gratitude || '',
        prayer: j.prayer || '',
        createdAt: j.created_at,
      }));
      writeScopedJSON(STORAGE_KEYS.JOURNAL_ENTRIES, pid, formatted);
    });

    // 16. Fetch Supplement Reminders (non-fatal when the table is not migrated yet)
    try {
      const { data: supplementRows, error: supplementError } = await supabase
        .from('supplement_progress')
        .select('*')
        .eq('user_id', userId);
      if (!supplementError && Array.isArray(supplementRows)) {
        const suppByPid = groupRowsByPregnancy(supplementRows);
        targetPids.forEach((pid) => {
          const supplementData = (suppByPid[pid] || [])[0];
          if (supplementData) {
            if (supplementData.daily_logs) {
              writeScopedJSON(STORAGE_KEYS.SUPPLEMENT_LOGS, pid, supplementData.daily_logs);
            }
            if (supplementData.settings) {
              writeScopedJSON(STORAGE_KEYS.SUPPLEMENT_SETTINGS, pid, supplementData.settings);
            }
          }
        });
        notifySupplementChange();
      }
    } catch (supplementErr) {
      console.warn('[supplement_progress] fetch skipped:', supplementErr);
    }

    // 17. Fetch Pregnancy Enhancements (non-fatal when table not migrated yet)
    try {
      const { data: enhRows, error: enhError } = await supabase
        .from('pregnancy_enhancements')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false });
      if (!enhError && Array.isArray(enhRows)) {
        const enhByPid = groupRowsByPregnancy(enhRows);
        targetPids.forEach((pid) => {
          const enhData = (enhByPid[pid] || [])[0];
          if (enhData) {
            if (Array.isArray(enhData.symptom_logs)) {
              writeScopedJSON(STORAGE_KEYS.SYMPTOM_LOGS, pid, enhData.symptom_logs);
            }
            if (enhData.birth_plan && Object.keys(enhData.birth_plan).length > 0) {
              writeScopedJSON(STORAGE_KEYS.BIRTH_PLAN, pid, enhData.birth_plan);
            }
            if (enhData.papa_missions && typeof enhData.papa_missions === 'object') {
              const {
                _voiceBonding,
                _customWeeklyTasks,
                _hospitalBagOverrides,
                _yogaActivity,
                _articleProgress,
                ...purePapaMissions
              } = enhData.papa_missions;
              writeScopedJSON(STORAGE_KEYS.PAPA_MISSIONS, pid, purePapaMissions);
              if (_voiceBonding && typeof _voiceBonding === 'object') {
                writeScopedJSON(STORAGE_KEYS.PAPA_VOICE_BONDING, pid, _voiceBonding);
              }
              if (Array.isArray(_customWeeklyTasks)) {
                writeScopedJSON(STORAGE_KEYS.CUSTOM_WEEKLY_TASKS, pid, _customWeeklyTasks);
              }
              if (_hospitalBagOverrides && typeof _hospitalBagOverrides === 'object') {
                writeScopedJSON(STORAGE_KEYS.HOSPITAL_BAG_OVERRIDES, pid, _hospitalBagOverrides);
              }
              if (_yogaActivity && typeof _yogaActivity === 'object') {
                writeScopedJSON(STORAGE_KEYS.YOGA_ACTIVITY, pid, _yogaActivity);
              }
              if (_articleProgress && typeof _articleProgress === 'object') {
                writeScopedJSON(STORAGE_KEYS.ARTICLE_PROGRESS, pid, _articleProgress);
              }
            }
            if (enhData.postpartum_data && Object.keys(enhData.postpartum_data).length > 0) {
              writeScopedJSON(STORAGE_KEYS.POSTPARTUM_DATA, pid, enhData.postpartum_data);
            }
          }
        });

        // Global custom_providers: take from most recently updated row
        const latestEnh = enhRows[0];
        if (latestEnh && Array.isArray(latestEnh.custom_providers)) {
          localStorage.setItem(STORAGE_KEYS.CUSTOM_PROVIDERS, JSON.stringify(latestEnh.custom_providers));
          notifyProvidersChange();
        }
        notifyPapaVoiceChange();
        notifyCustomWeeklyTasksChange();
        notifyYogaActivityChange();
      }
    } catch (enhErr) {
      console.warn('[pregnancy_enhancements] fetch skipped:', enhErr);
    }

    const fetchedAt = new Date().toISOString();
    saveLocalCloudSyncMeta({
      lastFetchedAt: fetchedAt,
      lastFetchedPregnancies: targetPids.length,
    });
    clearPendingCloudChanges();

    return {
      success: true,
      hasProfile: true,
      fetchedAt,
      message: `Seluruh data cloud Supabase (${targetPids.length} kehamilan) berhasil dimuat ke penyimpanan lokal!`,
    };
  } catch (err) {
    return {
      success: false,
      message: `Gagal memuat data dari cloud: ${err.message}`,
    };
  } finally {
    isHydratingFromCloud = false;
  }
}

registerCloudUploader(() => syncLocalToSupabase());

// ---- Kick Counter (Phase 4) ----

export async function getKickSessions() {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.KICK_SESSIONS));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveKickSession(session) {
  const sessions = await getKickSessions();
  const newSession = {
    ...session,
    id: `kick_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  sessions.unshift(newSession);
  localStorage.setItem(scopedKey(STORAGE_KEYS.KICK_SESSIONS), JSON.stringify(sessions));
  return newSession;
}

export async function deleteKickSession(id) {
  const sessions = await getKickSessions();
  const filtered = sessions.filter((s) => s.id !== id);
  localStorage.setItem(scopedKey(STORAGE_KEYS.KICK_SESSIONS), JSON.stringify(filtered));
  return filtered;
}

// ---- Contraction Timer (Phase 4) ----

export async function getContractionRecords() {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.CONTRACTION_RECORDS));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveContractionRecord(record) {
  const records = await getContractionRecords();
  const newRecord = {
    ...record,
    id: `cont_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
  };
  records.unshift(newRecord);
  localStorage.setItem(scopedKey(STORAGE_KEYS.CONTRACTION_RECORDS), JSON.stringify(records));
  return newRecord;
}

export async function clearContractionRecords() {
  localStorage.removeItem(scopedKey(STORAGE_KEYS.CONTRACTION_RECORDS));
  return [];
}

// ---- Labor Budget (Phase 4) ----

export async function getLaborBudget() {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.LABOR_BUDGET));
    return raw ? JSON.parse(raw) : { currentSavings: 0, targetOverride: null };
  } catch {
    return { currentSavings: 0, targetOverride: null };
  }
}

export async function saveLaborBudget(budget) {
  localStorage.setItem(scopedKey(STORAGE_KEYS.LABOR_BUDGET), JSON.stringify(budget));
  return budget;
}

// ---- USG Records (Biometri & Hasil Pemeriksaan Janin) ----

export async function getUSGRecords() {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.USG_RECORDS));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveUSGRecord(record) {
  const records = await getUSGRecords();
  const newRecord = {
    ...record,
    id: record.id || `usg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  // Prepend so latest visit is first
  records.unshift(newRecord);
  localStorage.setItem(scopedKey(STORAGE_KEYS.USG_RECORDS), JSON.stringify(records));
  return newRecord;
}

export async function deleteUSGRecord(id) {
  const records = await getUSGRecords();
  const filtered = records.filter((r) => r.id !== id);
  localStorage.setItem(scopedKey(STORAGE_KEYS.USG_RECORDS), JSON.stringify(filtered));
  return filtered;
}

// ---- Maternal Vitals (Kondisi Kesehatan Ibu / Buku KIA) ----

export async function getMaternalVitals() {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.MATERNAL_VITALS));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveMaternalVital(vital) {
  const vitals = await getMaternalVitals();
  const newVital = {
    ...vital,
    id: vital.id || `vital_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  vitals.unshift(newVital);
  localStorage.setItem(scopedKey(STORAGE_KEYS.MATERNAL_VITALS), JSON.stringify(vitals));
  return newVital;
}

export async function deleteMaternalVital(id) {
  const vitals = await getMaternalVitals();
  const filtered = vitals.filter((v) => v.id !== id);
  localStorage.setItem(scopedKey(STORAGE_KEYS.MATERNAL_VITALS), JSON.stringify(filtered));
  return filtered;
}

// ---- Islamic Daily Targets, Pustaka Checklist & Pregnancy Journal ----

export async function getIslamicDailyLogs() {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.ISLAMIC_DAILY));
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export async function toggleIslamicDailyTask(dateStr, taskId) {
  const logs = await getIslamicDailyLogs();
  const list = Array.isArray(logs[dateStr]) ? [...logs[dateStr]] : [];
  const idx = list.indexOf(taskId);
  if (idx >= 0) {
    list.splice(idx, 1);
  } else {
    list.push(taskId);
  }
  logs[dateStr] = list;
  localStorage.setItem(scopedKey(STORAGE_KEYS.ISLAMIC_DAILY), JSON.stringify(logs));
  return logs;
}

export async function getIslamicLibraryDone() {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.ISLAMIC_LIBRARY));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function toggleIslamicLibraryItem(itemId) {
  const done = await getIslamicLibraryDone();
  const idx = done.indexOf(itemId);
  if (idx >= 0) {
    done.splice(idx, 1);
  } else {
    done.push(itemId);
  }
  localStorage.setItem(scopedKey(STORAGE_KEYS.ISLAMIC_LIBRARY), JSON.stringify(done));
  return done;
}

export async function getJournalEntries() {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.JOURNAL_ENTRIES));
    const entries = raw ? JSON.parse(raw) : [];
    return [...entries].sort((a, b) => {
      const dateDiff = String(b.date || '').localeCompare(String(a.date || ''));
      if (dateDiff !== 0) return dateDiff;
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    });
  } catch {
    return [];
  }
}

export async function saveJournalEntry(entry) {
  const entries = await getJournalEntries();
  const newEntry = {
    ...entry,
    id: entry.id || `journal_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    createdAt: entry.createdAt || new Date().toISOString(),
  };
  entries.unshift(newEntry);
  localStorage.setItem(scopedKey(STORAGE_KEYS.JOURNAL_ENTRIES), JSON.stringify(entries));
  return newEntry;
}

export async function deleteJournalEntry(id) {
  const entries = await getJournalEntries();
  const filtered = entries.filter((e) => e.id !== id);
  localStorage.setItem(scopedKey(STORAGE_KEYS.JOURNAL_ENTRIES), JSON.stringify(filtered));
  return filtered;
}

// ---- Reset ----

export async function resetAllData() {
  const toRemove = [];
  for (let i = 0; i < localStorage.length; i += 1) {
    const k = localStorage.key(i);
    if (k && k.startsWith('bumpbuddy_')) {
      toRemove.push(k);
    }
  }
  toRemove.forEach((k) => localStorage.removeItem(k));
  Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
}

export { STORAGE_KEYS, DEFAULT_PREGNANCY_ID, PER_PREGNANCY_KEYS };
