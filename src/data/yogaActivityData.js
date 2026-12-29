/**
 * Prenatal Yoga Reminder & Activity Log Data Helpers
 */

import { formatLocalYMD } from '../utils/pregnancyCalc';

export const YOGA_WEEKDAYS = [
  { day: 1, short: 'Sen', label: 'Senin', ics: 'MO' },
  { day: 2, short: 'Sel', label: 'Selasa', ics: 'TU' },
  { day: 3, short: 'Rab', label: 'Rabu', ics: 'WE' },
  { day: 4, short: 'Kam', label: 'Kamis', ics: 'TH' },
  { day: 5, short: 'Jum', label: 'Jumat', ics: 'FR' },
  { day: 6, short: 'Sab', label: 'Sabtu', ics: 'SA' },
  { day: 0, short: 'Min', label: 'Minggu', ics: 'SU' },
];

export const YOGA_FEELINGS = [
  { id: 'segar', label: 'Segar & Lega', emoji: '🌿' },
  { id: 'rileks', label: 'Rileks & Tenang', emoji: '😌' },
  { id: 'ringan', label: 'Pegal Berkurang', emoji: '✨' },
  { id: 'lelah', label: 'Lumayan Lelah', emoji: '💛' },
];

export const DEFAULT_YOGA_ACTIVITY = {
  reminderEnabled: true,
  reminderTime: '07:30',
  reminderDays: [1, 3, 5, 0], // Sen, Rab, Jum, Min (4x/minggu ideal bumil)
  weeklyGoal: 3,
  dailyPoses: {}, // { 'YYYY-MM-DD': ['yoga-cat-cow', ...] }
  sessions: [], // [{ id, date, completedAt, durationMin, poseIds, poseNames, variation, feeling, note }]
};

function getMondayOfWeek(dateObj) {
  const d = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
  const day = d.getDay(); // 0=Sun, 1=Mon, ...
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

export function isYogaScheduledOnDate(yogaData, dateObj = new Date()) {
  if (!yogaData?.reminderEnabled) return false;
  const days = Array.isArray(yogaData.reminderDays) ? yogaData.reminderDays : [];
  if (days.length === 0) return false;
  return days.includes(dateObj.getDay());
}

export function getYogaStats(yogaData, todayStr = formatLocalYMD(new Date())) {
  const sessions = Array.isArray(yogaData?.sessions) ? yogaData.sessions : [];
  const dailyPoses = yogaData?.dailyPoses && typeof yogaData.dailyPoses === 'object' ? yogaData.dailyPoses : {};
  const posesToday = Array.isArray(dailyPoses[todayStr]) ? dailyPoses[todayStr] : [];

  const now = new Date();
  const monday = getMondayOfWeek(now);
  const weekDaysStatus = [];
  const activeDatesSet = new Set();

  sessions.forEach((s) => {
    if (s?.date) activeDatesSet.add(s.date);
  });
  Object.entries(dailyPoses).forEach(([dateKey, list]) => {
    if (Array.isArray(list) && list.length > 0) activeDatesSet.add(dateKey);
  });

  let daysPracticedThisWeek = 0;
  let minutesThisWeek = 0;
  let sessionsThisWeek = 0;

  for (let i = 0; i < 7; i++) {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    const key = formatLocalYMD(d);
    const daySessions = sessions.filter((s) => s?.date === key);
    const dayPoses = Array.isArray(dailyPoses[key]) ? dailyPoses[key] : [];
    const hasPractice = daySessions.length > 0 || dayPoses.length > 0;
    const isScheduled = Array.isArray(yogaData?.reminderDays)
      ? yogaData.reminderDays.includes(d.getDay())
      : false;

    if (hasPractice) daysPracticedThisWeek += 1;
    sessionsThisWeek += daySessions.length;
    minutesThisWeek += daySessions.reduce((acc, s) => acc + (Number(s.durationMin) || 0), 0);

    weekDaysStatus.push({
      date: key,
      day: d.getDay(),
      short: YOGA_WEEKDAYS[i].short,
      isToday: key === todayStr,
      done: hasPractice,
      scheduled: isScheduled,
    });
  }

  // Count unique active days streak (including today, or up to yesterday)
  let streakDays = 0;
  const checkDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!activeDatesSet.has(todayStr)) {
    checkDate.setDate(checkDate.getDate() - 1);
  }
  while (activeDatesSet.has(formatLocalYMD(checkDate))) {
    streakDays += 1;
    checkDate.setDate(checkDate.getDate() - 1);
    if (streakDays > 365) break;
  }

  const doneToday =
    sessions.some((s) => s?.date === todayStr) || posesToday.length > 0;

  const weeklyGoal = Math.max(1, Math.min(7, Number(yogaData?.weeklyGoal) || 3));
  const goalProgressCount = Math.max(sessionsThisWeek, daysPracticedThisWeek);

  return {
    doneToday,
    posesToday,
    posesTodayCount: posesToday.length,
    sessionsThisWeek,
    daysPracticedThisWeek,
    goalProgressCount,
    weeklyGoal,
    goalPct: Math.min(100, Math.round((goalProgressCount / weeklyGoal) * 100)),
    minutesThisWeek,
    streakDays,
    totalSessions: sessions.length,
    totalMinutesAllTime: sessions.reduce((acc, s) => acc + (Number(s.durationMin) || 0), 0),
    weekDaysStatus,
    isScheduledToday: isYogaScheduledOnDate(yogaData, now),
  };
}
