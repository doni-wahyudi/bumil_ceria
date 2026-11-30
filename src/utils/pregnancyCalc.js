/**
 * Pregnancy calculation utilities.
 * Uses local-midnight normalized dates and standard 280-day (40-week) Naegele timeline.
 */

function parseLocalMidnight(dateInput) {
  if (!dateInput) return new Date();
  if (dateInput instanceof Date) {
    return new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate());
  }
  const str = String(dateInput).trim();
  const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
  }
  const d = new Date(str);
  if (Number.isNaN(d.getTime())) {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function todayLocalMidnight() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Format any Date/ISO string as local YYYY-MM-DD without UTC timezone shift.
 * @param {string|Date} dateInput
 * @returns {string}
 */
export function formatLocalYMD(dateInput = new Date()) {
  const d = parseLocalMidnight(dateInput);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Derive canonical HPHT (YYYY-MM-DD) directly from a known HPL / EDD (USG or doctor).
 * HPL - 280 days = equivalent HPHT.
 * @param {string|Date} hplDate
 * @returns {string}
 */
export function deriveHphtFromHpl(hplDate) {
  if (!hplDate) return '';
  const hpl = parseLocalMidnight(hplDate);
  if (Number.isNaN(hpl.getTime())) return '';
  return formatLocalYMD(new Date(hpl.getTime() - 280 * MS_PER_DAY));
}

/**
 * Derive canonical HPHT (YYYY-MM-DD) from current gestational age (weeks + days)
 * relative to a reference date (defaults to today local midnight).
 * Matches getCurrentWeek / getCurrentDay where Week 1 Day 0 = 0 elapsed days.
 * @param {{ weeks: number|string, days?: number|string, referenceDate?: string|Date|null }} params
 * @returns {string}
 */
export function deriveHphtFromGestationAge({ weeks, days = 0, referenceDate = null }) {
  const w = Number(weeks);
  if (!Number.isFinite(w) || w < 1 || w > 42) return '';
  const d = Math.max(0, Math.min(6, Number(days) || 0));
  const ref = referenceDate ? parseLocalMidnight(referenceDate) : todayLocalMidnight();
  const totalDays = (Math.floor(w) - 1) * 7 + Math.floor(d);
  return formatLocalYMD(new Date(ref.getTime() - totalDays * MS_PER_DAY));
}

/**
 * Calculate HPL (Hari Perkiraan Lahir / Due Date) from HPHT.
 * @param {string|Date} hpht - HPHT date (Hari Pertama Haid Terakhir)
 * @returns {Date}
 */
export function calculateDueDate(hpht) {
  const start = parseLocalMidnight(hpht);
  return new Date(start.getTime() + 280 * MS_PER_DAY);
}

/**
 * Calculate total days elapsed since HPHT (0-294).
 * @param {string|Date} hpht
 * @returns {number}
 */
export function getTotalDaysElapsed(hpht) {
  const start = parseLocalMidnight(hpht);
  const today = todayLocalMidnight();
  const diffDays = Math.floor((today.getTime() - start.getTime()) / MS_PER_DAY);
  return Math.max(0, Math.min(diffDays, 294));
}

/**
 * Calculate the current pregnancy week from HPHT (1-42).
 * Week 1 = days 0..6, Week 2 = days 7..13, etc.
 * @param {string|Date} hpht
 * @returns {number} Week number (1-42)
 */
export function getCurrentWeek(hpht) {
  const totalDays = getTotalDaysElapsed(hpht);
  const week = Math.floor(totalDays / 7) + 1;
  return Math.max(1, Math.min(week, 42));
}

/**
 * Calculate the current day within the gestational week (0-6).
 * @param {string|Date} hpht
 * @returns {number} Day within week (0-6)
 */
export function getCurrentDay(hpht) {
  const totalDays = getTotalDaysElapsed(hpht);
  return totalDays % 7;
}

/**
 * Get exact 1-decimal percentage based on days elapsed out of 280 days.
 * @param {string|Date} hpht
 * @returns {number} 0.0-100.0
 */
export function getExactProgressPercentage(hpht) {
  const totalDays = Math.min(280, getTotalDaysElapsed(hpht));
  return Math.min(100, Math.round((totalDays / 280) * 1000) / 10);
}

/**
 * Format exact week + day label in Indonesian.
 * @param {number} week
 * @param {number} day
 * @returns {string}
 */
export function formatWeekDay(week, day = 0) {
  return `Minggu ${week}, Hari ke-${Math.max(0, Number(day) || 0)}`;
}

/**
 * Get the trimester based on week number.
 * @param {number} week
 * @returns {{ number: number, label: string, range: string }}
 */
export function getTrimester(week) {
  if (week <= 13) {
    return { number: 1, label: 'Trimester 1', range: 'Minggu 1-13' };
  } else if (week <= 27) {
    return { number: 2, label: 'Trimester 2', range: 'Minggu 14-27' };
  } else {
    return { number: 3, label: 'Trimester 3', range: 'Minggu 28-40' };
  }
}

/**
 * Calculate days remaining until due date.
 * @param {string|Date} hpht
 * @returns {number}
 */
export function getDaysRemaining(hpht) {
  const dueDate = calculateDueDate(hpht);
  const today = todayLocalMidnight();
  const diffDays = Math.round((dueDate.getTime() - today.getTime()) / MS_PER_DAY);
  return Math.max(0, diffDays);
}

/**
 * Get integer pregnancy progress as percentage (uses day precision when day provided).
 * @param {number} week
 * @param {number} [day]
 * @returns {number} 0-100
 */
export function getProgressPercentage(week, day = 0) {
  const w = Math.max(1, Number(week) || 1);
  const d = Math.max(0, Math.min(6, Number(day) || 0));
  const totalDays = (w - 1) * 7 + d;
  return Math.min(100, Math.round((totalDays / 280) * 100));
}

export const DATE_SOURCE_LABELS = {
  hpht: 'HPHT (Haid Terakhir)',
  usg_hpl: 'HPL dari USG / Dokter',
  gestation_age: 'Usia Kandungan Saat Ini',
};

/**
 * Format a date to Indonesian locale string.
 * @param {Date|string} date
 * @returns {string} e.g. "14 September 2026"
 */
export function formatDateID(date) {
  const d = parseLocalMidnight(date);
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Get a human-readable description of the pregnancy progress.
 * @param {number} week
 * @param {number} day
 * @returns {string} e.g. "Minggu 25, Hari ke-3"
 */
export function getProgressText(week, day = 0) {
  return `Minggu ${week}, Hari ke-${Math.max(0, Number(day) || 0)}`;
}
