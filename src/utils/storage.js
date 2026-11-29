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

const STORAGE_KEYS = {
  PROFILE: 'bumpbuddy_profile',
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
};

// ---- Profile ----

/**
 * @typedef {Object} Profile
 * @property {string} mamaName
 * @property {string} papaName
 * @property {string} hpht - ISO date string (YYYY-MM-DD)
 * @property {'bpjs' | 'asuransi_kerja' | 'mandiri'} insuranceType
 * @property {string} hospitalName - User-input hospital name
 * @property {string} hospitalAddress - Optional hospital address
 * @property {string} doctorName - Optional doctor name
 * @property {number|string} [heightCm] - Maternal height in cm
 * @property {number|string} [prePregnancyWeight] - Pre-pregnancy weight in kg
 */

export async function getProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROFILE);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function saveProfile(profile) {
  localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  return profile;
}

export async function updateProfile(updates) {
  const current = await getProfile();
  const updated = { ...current, ...updates };
  return saveProfile(updated);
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
    const raw = localStorage.getItem(STORAGE_KEYS.CHECKLIST);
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
  localStorage.setItem(STORAGE_KEYS.CHECKLIST, JSON.stringify(completed));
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
    const raw = localStorage.getItem(STORAGE_KEYS.USG_STATUS);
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
  localStorage.setItem(STORAGE_KEYS.USG_STATUS, JSON.stringify(status));
  return status[usgId];
}

// ---- Hospital Bag (Phase 2) ----

/**
 * Get packed item IDs.
 * @returns {Promise<string[]>}
 */
export async function getHospitalBagItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HOSPITAL_BAG);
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
  localStorage.setItem(STORAGE_KEYS.HOSPITAL_BAG, JSON.stringify(items));
  return index < 0;
}

/**
 * Get custom hospital bag items added by user.
 * @returns {Promise<Array<{ id: string, category: string, text: string }>>}
 */
export async function getCustomBagItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_BAG_ITEMS);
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
  localStorage.setItem(STORAGE_KEYS.CUSTOM_BAG_ITEMS, JSON.stringify(items));
  return newItem;
}

/**
 * Remove a custom item from the hospital bag.
 * @param {string} id
 */
export async function removeCustomBagItem(id) {
  const items = await getCustomBagItems();
  const filtered = items.filter((item) => item.id !== id);
  localStorage.setItem(STORAGE_KEYS.CUSTOM_BAG_ITEMS, JSON.stringify(filtered));

  // Also remove from packed items if present
  const packed = await getHospitalBagItems();
  const filteredPacked = packed.filter((itemId) => itemId !== id);
  localStorage.setItem(STORAGE_KEYS.HOSPITAL_BAG, JSON.stringify(filteredPacked));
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
    const raw = localStorage.getItem(STORAGE_KEYS.DOCTOR_VISITS);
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
  localStorage.setItem(STORAGE_KEYS.DOCTOR_VISITS, JSON.stringify(visits));
  return newVisit;
}

/**
 * Delete a doctor visit record.
 * @param {string} id
 */
export async function deleteDoctorVisit(id) {
  const visits = await getDoctorVisits();
  const filtered = visits.filter((v) => v.id !== id);
  localStorage.setItem(STORAGE_KEYS.DOCTOR_VISITS, JSON.stringify(filtered));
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
    const raw = localStorage.getItem(STORAGE_KEYS.DOCTOR_QUESTIONS);
    if (!raw) {
      // Default starter questions
      const defaultQuestions = [
        { id: 'q_default_1', text: 'Apakah posisi plasenta aman dan tidak menutupi jalan lahir?', isAnswered: false, note: '' },
        { id: 'q_default_2', text: 'Bagaimana jumlah dan kejernihan air ketuban saat ini?', isAnswered: false, note: '' },
        { id: 'q_default_3', text: 'Apakah vitamin yang dikonsumsi saat ini sudah cukup atau perlu tambahan zat besi/kalsium?', isAnswered: false, note: '' },
      ];
      localStorage.setItem(STORAGE_KEYS.DOCTOR_QUESTIONS, JSON.stringify(defaultQuestions));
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
  localStorage.setItem(STORAGE_KEYS.DOCTOR_QUESTIONS, JSON.stringify(questions));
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
    localStorage.setItem(STORAGE_KEYS.DOCTOR_QUESTIONS, JSON.stringify(questions));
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
  localStorage.setItem(STORAGE_KEYS.DOCTOR_QUESTIONS, JSON.stringify(filtered));
  return filtered;
}

// ---- Daily Water & Vitamin Log (Phase 2) ----

/**
 * Get daily log for a specific date (YYYY-MM-DD).
 * @param {string} dateStr
 */
export async function getDailyLog(dateStr) {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.DAILY_LOGS);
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
    const raw = localStorage.getItem(STORAGE_KEYS.DAILY_LOGS);
    const logs = raw ? JSON.parse(raw) : {};
    const current = logs[dateStr] || { waterGlasses: 0, tookVitamin: false };
    logs[dateStr] = { ...current, ...updates };
    localStorage.setItem(STORAGE_KEYS.DAILY_LOGS, JSON.stringify(logs));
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
    const raw = localStorage.getItem(STORAGE_KEYS.DAILY_LOGS);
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

  try {
    // 1. Sync Profile
    const profile = await getProfile();
    if (profile) {
      assertNoSupabaseError(
        await supabase.from('profiles').upsert({
          user_id: userId,
          mama_name: profile.mamaName || 'Mama',
          papa_name: profile.papaName || 'Papa',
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
    const rawDaily = localStorage.getItem(STORAGE_KEYS.DAILY_LOGS);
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

  try {
    // 1. Fetch Profile
    const profData = assertNoSupabaseError(
      await supabase.from('profiles').select('*').eq('user_id', userId).maybeSingle(),
      'profiles',
    );
    if (profData) {
      await saveProfile({
        mamaName: profData.mama_name,
        papaName: profData.papa_name,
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
      localStorage.setItem(STORAGE_KEYS.CHECKLIST, JSON.stringify(ids));
    }

    // 3. Fetch USG Milestones
    const usgData = assertNoSupabaseError(
      await supabase.from('usg_completions').select('usg_id').eq('user_id', userId),
      'usg_completions',
    );
    if (usgData) {
      const usgMap = {};
      usgData.forEach((r) => { usgMap[r.usg_id] = true; });
      localStorage.setItem(STORAGE_KEYS.USG_STATUS, JSON.stringify(usgMap));
    }

    // 4. Fetch Hospital Bag
    const bagData = assertNoSupabaseError(
      await supabase.from('hospital_bag_completions').select('item_id').eq('user_id', userId),
      'hospital_bag_completions',
    );
    if (bagData) {
      const ids = bagData.map((r) => r.item_id);
      localStorage.setItem(STORAGE_KEYS.HOSPITAL_BAG, JSON.stringify(ids));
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
      localStorage.setItem(STORAGE_KEYS.CUSTOM_BAG_ITEMS, JSON.stringify(formattedBag));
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
      localStorage.setItem(STORAGE_KEYS.DOCTOR_VISITS, JSON.stringify(formatted));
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
      localStorage.setItem(STORAGE_KEYS.DOCTOR_QUESTIONS, JSON.stringify(formattedQ));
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
      localStorage.setItem(STORAGE_KEYS.DAILY_LOGS, JSON.stringify(dailyMap));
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
      localStorage.setItem(STORAGE_KEYS.KICK_SESSIONS, JSON.stringify(formatted));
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
      localStorage.setItem(STORAGE_KEYS.CONTRACTION_RECORDS, JSON.stringify(formatted));
    }

    // 11. Fetch Labor Budget
    const budgetData = assertNoSupabaseError(
      await supabase.from('labor_budget').select('*').eq('user_id', userId).maybeSingle(),
      'labor_budget',
    );
    if (budgetData) {
      localStorage.setItem(STORAGE_KEYS.LABOR_BUDGET, JSON.stringify({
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
      localStorage.setItem(STORAGE_KEYS.USG_RECORDS, JSON.stringify(formatted));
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
      localStorage.setItem(STORAGE_KEYS.MATERNAL_VITALS, JSON.stringify(formatted));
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
    const raw = localStorage.getItem(STORAGE_KEYS.KICK_SESSIONS);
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
  localStorage.setItem(STORAGE_KEYS.KICK_SESSIONS, JSON.stringify(sessions));
  return newSession;
}

export async function deleteKickSession(id) {
  const sessions = await getKickSessions();
  const filtered = sessions.filter((s) => s.id !== id);
  localStorage.setItem(STORAGE_KEYS.KICK_SESSIONS, JSON.stringify(filtered));
  return filtered;
}

// ---- Contraction Timer (Phase 4) ----

export async function getContractionRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CONTRACTION_RECORDS);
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
  localStorage.setItem(STORAGE_KEYS.CONTRACTION_RECORDS, JSON.stringify(records));
  return newRecord;
}

export async function clearContractionRecords() {
  localStorage.removeItem(STORAGE_KEYS.CONTRACTION_RECORDS);
  return [];
}

// ---- Labor Budget (Phase 4) ----

export async function getLaborBudget() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LABOR_BUDGET);
    return raw ? JSON.parse(raw) : { currentSavings: 0, targetOverride: null };
  } catch {
    return { currentSavings: 0, targetOverride: null };
  }
}

export async function saveLaborBudget(budget) {
  localStorage.setItem(STORAGE_KEYS.LABOR_BUDGET, JSON.stringify(budget));
  return budget;
}

// ---- USG Records (Biometri & Hasil Pemeriksaan Janin) ----

export async function getUSGRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USG_RECORDS);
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
  localStorage.setItem(STORAGE_KEYS.USG_RECORDS, JSON.stringify(records));
  return newRecord;
}

export async function deleteUSGRecord(id) {
  const records = await getUSGRecords();
  const filtered = records.filter((r) => r.id !== id);
  localStorage.setItem(STORAGE_KEYS.USG_RECORDS, JSON.stringify(filtered));
  return filtered;
}

// ---- Maternal Vitals (Kondisi Kesehatan Ibu / Buku KIA) ----

export async function getMaternalVitals() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MATERNAL_VITALS);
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
  localStorage.setItem(STORAGE_KEYS.MATERNAL_VITALS, JSON.stringify(vitals));
  return newVital;
}

export async function deleteMaternalVital(id) {
  const vitals = await getMaternalVitals();
  const filtered = vitals.filter((v) => v.id !== id);
  localStorage.setItem(STORAGE_KEYS.MATERNAL_VITALS, JSON.stringify(filtered));
  return filtered;
}

// ---- Reset ----

export async function resetAllData() {
  Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
}

export { STORAGE_KEYS };
