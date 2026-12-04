/**
 * Storage abstraction layer.
 * Currently uses localStorage. Designed to be swapped with Supabase.
 *
 * All functions follow a consistent async interface so the Supabase
 * migration will be a drop-in replacement without changing consumers.
 */

import { getSupabase, getSession, getDeviceUserId } from './supabaseClient';

/**
 * Get effective user ID: prefers authenticated Supabase user ID, falls back to persistent device ID.
 */
export async function getEffectiveUserId() {
  try {
    const { data } = await getSession();
    if (data?.session?.user?.id) {
      return data.session.user.id;
    }
  } catch {
    // fallback
  }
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
  POSTPARTUM_DATA: 'bumpbuddy_postpartum_data',
};

const PER_PREGNANCY_KEYS = [
  STORAGE_KEYS.PROFILE,
  STORAGE_KEYS.CHECKLIST,
  STORAGE_KEYS.USG_STATUS,
  STORAGE_KEYS.HOSPITAL_BAG,
  STORAGE_KEYS.CUSTOM_BAG_ITEMS,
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

export async function updatePregnancyMeta(pregnancyId, updates) {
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
 */
export async function addCustomBagItem(category, text, qty = '1 buah') {
  const items = await getCustomBagItems();
  const newItem = {
    id: `custom_hb_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    category,
    text,
    qty: qty || '1 buah',
    isCustom: true,
  };
  items.push(newItem);
  localStorage.setItem(scopedKey(STORAGE_KEYS.CUSTOM_BAG_ITEMS), JSON.stringify(items));
  return newItem;
}

/**
 * Remove a custom item from the hospital bag.
 * @param {string} id
 */
export async function removeCustomBagItem(id) {
  const items = await getCustomBagItems();
  const filtered = items.filter((item) => item.id !== id);
  localStorage.setItem(scopedKey(STORAGE_KEYS.CUSTOM_BAG_ITEMS), JSON.stringify(filtered));

  // Also remove from packed items if present
  const packed = await getHospitalBagItems();
  const filteredPacked = packed.filter((itemId) => itemId !== id);
  localStorage.setItem(scopedKey(STORAGE_KEYS.HOSPITAL_BAG), JSON.stringify(filteredPacked));
  return filtered;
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
const DEFAULT_SUPPLEMENT_SETTINGS = { enabled: {}, times: {}, custom: [] };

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
 * Settings shape: { enabled: { [id]: boolean }, times: { [id]: 'HH:MM' }, custom: [{ id, name, dose, time }] }
 */
export async function getSupplementSettings() {
  try {
    const raw = localStorage.getItem(scopedKey(STORAGE_KEYS.SUPPLEMENT_SETTINGS));
    const parsed = raw ? JSON.parse(raw) : {};
    return {
      enabled: parsed.enabled && typeof parsed.enabled === 'object' ? parsed.enabled : {},
      times: parsed.times && typeof parsed.times === 'object' ? parsed.times : {},
      custom: Array.isArray(parsed.custom) ? parsed.custom : [],
    };
  } catch {
    return { ...DEFAULT_SUPPLEMENT_SETTINGS };
  }
}

export async function saveSupplementSettings(settings) {
  const clean = {
    enabled: settings?.enabled || {},
    times: settings?.times || {},
    custom: Array.isArray(settings?.custom) ? settings.custom : [],
  };
  localStorage.setItem(scopedKey(STORAGE_KEYS.SUPPLEMENT_SETTINGS), JSON.stringify(clean));
  notifySupplementChange();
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
  if (supplementId === 'ttd') {
    const daily = await getDailyLog(dateStr);
    await updateDailyLog(dateStr, { tookVitamin: !daily?.tookVitamin });
  } else {
    const logs = await getSupplementLogs();
    const list = Array.isArray(logs[dateStr]) ? [...logs[dateStr]] : [];
    const idx = list.indexOf(supplementId);
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.push(supplementId);
    }
    logs[dateStr] = list;
    localStorage.setItem(scopedKey(STORAGE_KEYS.SUPPLEMENT_LOGS), JSON.stringify(logs));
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
  localStorage.setItem(scopedKey(STORAGE_KEYS.PAPA_MISSIONS), JSON.stringify(logs));
  return logs;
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

export async function savePostpartumData(data) {
  const record = {
    ...data,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(scopedKey(STORAGE_KEYS.POSTPARTUM_DATA), JSON.stringify(record));
  return record;
}

// ---- Supabase Cloud Sync (Phase 3) ----

export async function isCloudConnected() {
  const supabase = getSupabase();
  return !!supabase;
}

function assertNoSupabaseError(response, tableName) {
  if (response?.error) {
    throw new Error(`[${tableName}] ${response.error.message}`);
  }
  return response?.data;
}

export async function syncLocalToSupabase() {
  const supabase = getSupabase();
  if (!supabase) {
    return { success: false, message: 'Koneksi Supabase belum aktif. Pastikan backend Supabase terhubung.' };
  }

  const userId = await getEffectiveUserId();
  const activePregnancyId = getActivePregnancyId();

  try {
    // 1. Sync Profile
    const profile = await getProfile();
    if (profile) {
      const pregnanciesMeta = await getPregnancies();
      assertNoSupabaseError(
        await supabase.from('profiles').upsert({
          user_id: userId,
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
          updated_at: new Date().toISOString(),
        }, { onConflict: 'user_id' }),
        'profiles',
      );
    }

    // 2. Sync Weekly Checklist
    const completed = await getCompletedItems();
    if (completed.length > 0) {
      const records = completed.map((itemId) => ({
        user_id: userId,
        item_id: itemId,
      }));
      assertNoSupabaseError(
        await supabase.from('checklist_completions').upsert(records, { onConflict: 'user_id,item_id' }),
        'checklist_completions',
      );
    }

    // 3. Sync USG Milestones
    const usgStatus = await getUSGStatus();
    const usgCompleted = Object.entries(usgStatus).filter(([, done]) => done).map(([id]) => id);
    if (usgCompleted.length > 0) {
      const records = usgCompleted.map((usgId) => ({
        user_id: userId,
        usg_id: usgId,
      }));
      assertNoSupabaseError(
        await supabase.from('usg_completions').upsert(records, { onConflict: 'user_id,usg_id' }),
        'usg_completions',
      );
    }

    // 4. Sync Hospital Bag Packed Status
    const bagPacked = await getHospitalBagItems();
    if (bagPacked.length > 0) {
      const records = bagPacked.map((itemId) => ({
        user_id: userId,
        item_id: itemId,
      }));
      assertNoSupabaseError(
        await supabase.from('hospital_bag_completions').upsert(records, { onConflict: 'user_id,item_id' }),
        'hospital_bag_completions',
      );
    }

    // 5. Sync Custom Bag Items (clean replace to avoid duplicates)
    const customBag = await getCustomBagItems();
    if (customBag.length > 0) {
      assertNoSupabaseError(
        await supabase.from('custom_bag_items').delete().eq('user_id', userId),
        'custom_bag_items',
      );
      const records = customBag.map((ci) => ({
        user_id: userId,
        category: ci.category,
        title: ci.text,
      }));
      assertNoSupabaseError(
        await supabase.from('custom_bag_items').insert(records),
        'custom_bag_items',
      );
    }

    // 6. Sync Doctor Visits (clean replace to avoid duplicates)
    const visits = await getDoctorVisits();
    if (visits.length > 0) {
      assertNoSupabaseError(
        await supabase.from('doctor_visits').delete().eq('user_id', userId),
        'doctor_visits',
      );
      const records = visits.map((v) => ({
        user_id: userId,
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

    // 7. Sync Doctor Questions (clean replace to avoid duplicates)
    const questions = await getDoctorQuestions();
    if (questions.length > 0) {
      assertNoSupabaseError(
        await supabase.from('doctor_questions').delete().eq('user_id', userId),
        'doctor_questions',
      );
      const records = questions.map((q) => ({
        user_id: userId,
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
    const rawDaily = localStorage.getItem(scopedKey(STORAGE_KEYS.DAILY_LOGS));
    if (rawDaily) {
      try {
        const dailyLogs = JSON.parse(rawDaily);
        const entries = Object.entries(dailyLogs);
        if (entries.length > 0) {
          const records = entries.map(([date, val]) => ({
            user_id: userId,
            date,
            water_glasses: val.waterGlasses || 0,
            took_vitamin: !!val.tookVitamin,
          }));
          assertNoSupabaseError(
            await supabase.from('daily_logs').upsert(records, { onConflict: 'user_id,date' }),
            'daily_logs',
          );
        }
      } catch (err) {
        if (err instanceof Error && err.message.startsWith('[daily_logs]')) {
          throw err;
        }
      }
    }

    // 9. Sync Kick Sessions (Cardiff 10)
    const kickSessions = await getKickSessions();
    if (kickSessions.length > 0) {
      assertNoSupabaseError(
        await supabase.from('kick_sessions').delete().eq('user_id', userId),
        'kick_sessions',
      );
      const records = kickSessions.map((k) => ({
        user_id: userId,
        date: k.date,
        kicks: k.kicks,
        duration_seconds: k.durationSeconds || 0,
        notes: k.notes || '',
        created_at: k.createdAt || new Date().toISOString(),
      }));
      assertNoSupabaseError(
        await supabase.from('kick_sessions').insert(records),
        'kick_sessions',
      );
    }

    // 10. Sync Contraction Records (5-1-1)
    const contractions = await getContractionRecords();
    if (contractions.length > 0) {
      assertNoSupabaseError(
        await supabase.from('contraction_records').delete().eq('user_id', userId),
        'contraction_records',
      );
      const records = contractions.map((c) => ({
        user_id: userId,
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
    const laborBudget = await getLaborBudget();
    if (laborBudget) {
      assertNoSupabaseError(
        await supabase.from('labor_budget').upsert({
          user_id: userId,
          current_savings: laborBudget.currentSavings || 0,
          target_override: laborBudget.targetOverride || null,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'user_id' }),
        'labor_budget',
      );
    }

    // 12. Sync USG Records (Biometri Janin)
    const usgRecords = await getUSGRecords();
    if (usgRecords.length > 0) {
      assertNoSupabaseError(
        await supabase.from('usg_records').delete().eq('user_id', userId),
        'usg_records',
      );
      const records = usgRecords.map((u) => ({
        user_id: userId,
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
        created_at: u.createdAt || new Date().toISOString(),
      }));
      assertNoSupabaseError(
        await supabase.from('usg_records').insert(records),
        'usg_records',
      );
    }

    // 13. Sync Maternal Vitals (Buku KIA)
    const vitals = await getMaternalVitals();
    if (vitals.length > 0) {
      assertNoSupabaseError(
        await supabase.from('maternal_vitals').delete().eq('user_id', userId),
        'maternal_vitals',
      );
      const records = vitals.map((v) => ({
        user_id: userId,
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
        created_at: v.createdAt || new Date().toISOString(),
      }));
      assertNoSupabaseError(
        await supabase.from('maternal_vitals').insert(records),
        'maternal_vitals',
      );
    }

    // 14. Sync Islamic Progress (Target Harian & Pustaka per kehamilan)
    const islamicDaily = await getIslamicDailyLogs();
    const islamicLibrary = await getIslamicLibraryDone();
    assertNoSupabaseError(
      await supabase.from('islamic_progress').upsert({
        user_id: userId,
        pregnancy_id: activePregnancyId,
        daily_logs: islamicDaily,
        library_done: islamicLibrary,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id,pregnancy_id' }),
      'islamic_progress',
    );

    // 15. Sync Pregnancy Journals (Catatan & Rekap Bumil)
    const journals = await getJournalEntries();
    if (journals.length > 0) {
      assertNoSupabaseError(
        await supabase
          .from('pregnancy_journals')
          .delete()
          .eq('user_id', userId)
          .eq('pregnancy_id', activePregnancyId),
        'pregnancy_journals',
      );
      const records = journals.map((j) => ({
        user_id: userId,
        pregnancy_id: activePregnancyId,
        date: j.date,
        week: parseInt(j.week, 10) || 1,
        day: parseInt(j.day, 10) || 0,
        trimester: parseInt(j.trimester, 10) || 1,
        mood: j.mood || 'tenang',
        title: j.title || '',
        content: j.content || '',
        gratitude: j.gratitude || '',
        prayer: j.prayer || '',
        created_at: j.createdAt || new Date().toISOString(),
      }));
      assertNoSupabaseError(
        await supabase.from('pregnancy_journals').insert(records),
        'pregnancy_journals',
      );
    }

    // 16. Sync Supplement Reminders (non-fatal: table is added by supabase_migration_update.sql)
    try {
      const supplementLogs = await getSupplementLogs();
      const supplementSettings = await getSupplementSettings();
      const { error: supplementError } = await supabase.from('supplement_progress').upsert({
        user_id: userId,
        pregnancy_id: activePregnancyId,
        daily_logs: supplementLogs,
        settings: supplementSettings,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id,pregnancy_id' });
      if (supplementError) {
        console.warn('[supplement_progress] sync skipped:', supplementError.message);
      }
    } catch (supplementErr) {
      console.warn('[supplement_progress] sync skipped:', supplementErr);
    }

    // 17. Sync Pregnancy Enhancements (Symptoms, Birth Plan, Papa Missions, Postpartum, Custom Providers)
    try {
      const [symptomLogs, birthPlan, papaMissions, postpartumData, customProviders] = await Promise.all([
        getSymptomLogs(),
        getBirthPlan(),
        getPapaMissions(),
        getPostpartumData(),
        getCustomProviders(),
      ]);
      const { error: enhError } = await supabase.from('pregnancy_enhancements').upsert({
        user_id: userId,
        pregnancy_id: activePregnancyId,
        symptom_logs: symptomLogs,
        birth_plan: birthPlan || {},
        papa_missions: papaMissions,
        postpartum_data: postpartumData || {},
        custom_providers: customProviders,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id,pregnancy_id' });
      if (enhError) {
        console.warn('[pregnancy_enhancements] sync skipped:', enhError.message);
      }
    } catch (enhErr) {
      console.warn('[pregnancy_enhancements] sync skipped:', enhErr);
    }

    return {
      success: true,
      message: 'Seluruh data lokal & progres medis berhasil disinkronkan ke cloud Supabase!',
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

  const userId = await getEffectiveUserId();
  const activePregnancyId = getActivePregnancyId();

  try {
    // 1. Fetch Profile
    const profData = assertNoSupabaseError(
      await supabase.from('profiles').select('*').eq('user_id', userId).maybeSingle(),
      'profiles',
    );
    if (profData) {
      if (Array.isArray(profData.pregnancies_meta) && profData.pregnancies_meta.length > 0) {
        writePregnanciesRaw(profData.pregnancies_meta);
      }
      await saveProfile({
        mamaName: profData.mama_name,
        papaName: profData.papa_name,
        childNumber: profData.child_number || 1,
        babyNickname: profData.baby_nickname || '',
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
      });
    }

    // 2. Fetch Checklist
    const checkData = assertNoSupabaseError(
      await supabase.from('checklist_completions').select('item_id').eq('user_id', userId),
      'checklist_completions',
    );
    if (checkData) {
      const ids = checkData.map((r) => r.item_id);
      localStorage.setItem(scopedKey(STORAGE_KEYS.CHECKLIST), JSON.stringify(ids));
    }

    // 3. Fetch USG Milestones
    const usgData = assertNoSupabaseError(
      await supabase.from('usg_completions').select('usg_id').eq('user_id', userId),
      'usg_completions',
    );
    if (usgData) {
      const usgMap = {};
      usgData.forEach((r) => { usgMap[r.usg_id] = true; });
      localStorage.setItem(scopedKey(STORAGE_KEYS.USG_STATUS), JSON.stringify(usgMap));
    }

    // 4. Fetch Hospital Bag
    const bagData = assertNoSupabaseError(
      await supabase.from('hospital_bag_completions').select('item_id').eq('user_id', userId),
      'hospital_bag_completions',
    );
    if (bagData) {
      const ids = bagData.map((r) => r.item_id);
      localStorage.setItem(scopedKey(STORAGE_KEYS.HOSPITAL_BAG), JSON.stringify(ids));
    }

    // 5. Fetch Custom Bag Items
    const customBagData = assertNoSupabaseError(
      await supabase.from('custom_bag_items').select('*').eq('user_id', userId),
      'custom_bag_items',
    );
    if (customBagData && customBagData.length > 0) {
      const formattedBag = customBagData.map((ci) => ({
        id: ci.id || `custom_hb_${Date.now()}`,
        category: ci.category,
        text: ci.title,
        qty: '1 buah',
        isCustom: true,
      }));
      localStorage.setItem(scopedKey(STORAGE_KEYS.CUSTOM_BAG_ITEMS), JSON.stringify(formattedBag));
    }

    // 6. Fetch Doctor Visits
    const visitData = assertNoSupabaseError(
      await supabase.from('doctor_visits').select('*').eq('user_id', userId).order('date', { ascending: false }),
      'doctor_visits',
    );
    if (visitData) {
      const formatted = visitData.map((v) => ({
        id: v.id,
        date: v.date,
        week: v.week,
        bloodPressure: v.blood_pressure,
        motherWeight: v.mother_weight,
        babyWeight: v.baby_weight,
        doctorNotes: v.doctor_notes,
        doctorName: v.doctor_name,
      }));
      localStorage.setItem(scopedKey(STORAGE_KEYS.DOCTOR_VISITS), JSON.stringify(formatted));
    }

    // 7. Fetch Doctor Questions
    const qData = assertNoSupabaseError(
      await supabase.from('doctor_questions').select('*').eq('user_id', userId),
      'doctor_questions',
    );
    if (qData && qData.length > 0) {
      const formattedQ = qData.map((q) => ({
        id: q.id || `q_${Date.now()}`,
        text: q.text,
        isAnswered: q.is_answered,
        note: q.note || '',
      }));
      localStorage.setItem(scopedKey(STORAGE_KEYS.DOCTOR_QUESTIONS), JSON.stringify(formattedQ));
    }

    // 8. Fetch Daily Logs
    const dailyData = assertNoSupabaseError(
      await supabase.from('daily_logs').select('*').eq('user_id', userId),
      'daily_logs',
    );
    if (dailyData && dailyData.length > 0) {
      const dailyMap = {};
      dailyData.forEach((row) => {
        dailyMap[row.date] = {
          waterGlasses: row.water_glasses || 0,
          tookVitamin: !!row.took_vitamin,
        };
      });
      localStorage.setItem(scopedKey(STORAGE_KEYS.DAILY_LOGS), JSON.stringify(dailyMap));
    }

    // 9. Fetch Kick Sessions
    const kickData = assertNoSupabaseError(
      await supabase.from('kick_sessions').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
      'kick_sessions',
    );
    if (kickData && kickData.length > 0) {
      const formatted = kickData.map((k) => ({
        id: k.id || `kick_${Date.now()}`,
        date: k.date,
        kicks: k.kicks,
        durationSeconds: k.duration_seconds,
        notes: k.notes,
        createdAt: k.created_at,
      }));
      localStorage.setItem(scopedKey(STORAGE_KEYS.KICK_SESSIONS), JSON.stringify(formatted));
    }

    // 10. Fetch Contraction Records
    const contData = assertNoSupabaseError(
      await supabase.from('contraction_records').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
      'contraction_records',
    );
    if (contData && contData.length > 0) {
      const formatted = contData.map((c) => ({
        id: c.id || `cont_${Date.now()}`,
        startTime: c.start_time,
        durationSeconds: c.duration_seconds,
        intervalMinutes: c.interval_minutes,
        intensity: c.intensity,
      }));
      localStorage.setItem(scopedKey(STORAGE_KEYS.CONTRACTION_RECORDS), JSON.stringify(formatted));
    }

    // 11. Fetch Labor Budget
    const budgetData = assertNoSupabaseError(
      await supabase.from('labor_budget').select('*').eq('user_id', userId).maybeSingle(),
      'labor_budget',
    );
    if (budgetData) {
      localStorage.setItem(scopedKey(STORAGE_KEYS.LABOR_BUDGET), JSON.stringify({
        currentSavings: budgetData.current_savings || 0,
        targetOverride: budgetData.target_override || null,
      }));
    }

    // 12. Fetch USG Records
    const usgRecData = assertNoSupabaseError(
      await supabase.from('usg_records').select('*').eq('user_id', userId).order('date', { ascending: false }),
      'usg_records',
    );
    if (usgRecData && usgRecData.length > 0) {
      const formatted = usgRecData.map((u) => ({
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
      localStorage.setItem(scopedKey(STORAGE_KEYS.USG_RECORDS), JSON.stringify(formatted));
    }

    // 13. Fetch Maternal Vitals
    const vitalData = assertNoSupabaseError(
      await supabase.from('maternal_vitals').select('*').eq('user_id', userId).order('date', { ascending: false }),
      'maternal_vitals',
    );
    if (vitalData && vitalData.length > 0) {
      const formatted = vitalData.map((v) => ({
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
      localStorage.setItem(scopedKey(STORAGE_KEYS.MATERNAL_VITALS), JSON.stringify(formatted));
    }

    // 14. Fetch Islamic Progress
    const islamicData = assertNoSupabaseError(
      await supabase
        .from('islamic_progress')
        .select('*')
        .eq('user_id', userId)
        .eq('pregnancy_id', activePregnancyId)
        .maybeSingle(),
      'islamic_progress',
    );
    if (islamicData) {
      if (islamicData.daily_logs) {
        localStorage.setItem(scopedKey(STORAGE_KEYS.ISLAMIC_DAILY), JSON.stringify(islamicData.daily_logs));
      }
      if (Array.isArray(islamicData.library_done)) {
        localStorage.setItem(scopedKey(STORAGE_KEYS.ISLAMIC_LIBRARY), JSON.stringify(islamicData.library_done));
      }
    }

    // 15. Fetch Pregnancy Journals
    const journalData = assertNoSupabaseError(
      await supabase
        .from('pregnancy_journals')
        .select('*')
        .eq('user_id', userId)
        .eq('pregnancy_id', activePregnancyId)
        .order('date', { ascending: false }),
      'pregnancy_journals',
    );
    if (journalData && journalData.length > 0) {
      const formatted = journalData.map((j) => ({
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
      localStorage.setItem(scopedKey(STORAGE_KEYS.JOURNAL_ENTRIES), JSON.stringify(formatted));
    }

    // 16. Fetch Supplement Reminders (non-fatal when the table is not migrated yet)
    try {
      const { data: supplementData, error: supplementError } = await supabase
        .from('supplement_progress')
        .select('*')
        .eq('user_id', userId)
        .eq('pregnancy_id', activePregnancyId)
        .maybeSingle();
      if (!supplementError && supplementData) {
        if (supplementData.daily_logs) {
          localStorage.setItem(
            scopedKey(STORAGE_KEYS.SUPPLEMENT_LOGS),
            JSON.stringify(supplementData.daily_logs),
          );
        }
        if (supplementData.settings) {
          localStorage.setItem(
            scopedKey(STORAGE_KEYS.SUPPLEMENT_SETTINGS),
            JSON.stringify(supplementData.settings),
          );
        }
      }
    } catch (supplementErr) {
      console.warn('[supplement_progress] fetch skipped:', supplementErr);
    }

    // 17. Fetch Pregnancy Enhancements (non-fatal when table not migrated yet)
    try {
      const { data: enhData, error: enhError } = await supabase
        .from('pregnancy_enhancements')
        .select('*')
        .eq('user_id', userId)
        .eq('pregnancy_id', activePregnancyId)
        .maybeSingle();
      if (!enhError && enhData) {
        if (Array.isArray(enhData.symptom_logs)) {
          localStorage.setItem(scopedKey(STORAGE_KEYS.SYMPTOM_LOGS), JSON.stringify(enhData.symptom_logs));
        }
        if (enhData.birth_plan && Object.keys(enhData.birth_plan).length > 0) {
          localStorage.setItem(scopedKey(STORAGE_KEYS.BIRTH_PLAN), JSON.stringify(enhData.birth_plan));
        }
        if (enhData.papa_missions) {
          localStorage.setItem(scopedKey(STORAGE_KEYS.PAPA_MISSIONS), JSON.stringify(enhData.papa_missions));
        }
        if (enhData.postpartum_data && Object.keys(enhData.postpartum_data).length > 0) {
          localStorage.setItem(scopedKey(STORAGE_KEYS.POSTPARTUM_DATA), JSON.stringify(enhData.postpartum_data));
        }
        if (Array.isArray(enhData.custom_providers) && enhData.custom_providers.length > 0) {
          localStorage.setItem(STORAGE_KEYS.CUSTOM_PROVIDERS, JSON.stringify(enhData.custom_providers));
          notifyProvidersChange();
        }
      }
    } catch (enhErr) {
      console.warn('[pregnancy_enhancements] fetch skipped:', enhErr);
    }

    return {
      success: true,
      message: 'Seluruh data cloud Supabase berhasil dimuat ke penyimpanan lokal!',
    };
  } catch (err) {
    return {
      success: false,
      message: `Gagal memuat data dari cloud: ${err.message}`,
    };
  }
}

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
