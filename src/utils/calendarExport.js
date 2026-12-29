/**
 * RFC 5545 iCalendar (.ics) generator for Google Calendar, Apple Calendar, and Outlook.
 * Lets expecting parents receive reliable OS-level alarms even when the PWA is closed.
 */

function escapeIcsText(text) {
  return String(text || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function formatLocalIcsDateTime(date) {
  return (
    `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}` +
    `T${pad2(date.getHours())}${pad2(date.getMinutes())}00`
  );
}

function formatUtcStamp(date = new Date()) {
  return (
    `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}` +
    `T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`
  );
}

function buildVEvent({
  uid,
  summary,
  description = '',
  location = '',
  startDate,
  durationMinutes = 30,
  rrule = '',
  alarms = ['-PT15M'],
}) {
  const endDate = new Date(startDate.getTime() + durationMinutes * 60 * 1000);
  const lines = [
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${formatUtcStamp()}`,
    `DTSTART:${formatLocalIcsDateTime(startDate)}`,
    `DTEND:${formatLocalIcsDateTime(endDate)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
  ];
  if (description) lines.push(`DESCRIPTION:${escapeIcsText(description)}`);
  if (location) lines.push(`LOCATION:${escapeIcsText(location)}`);
  if (rrule) lines.push(`RRULE:${rrule}`);

  alarms.forEach((trigger) => {
    lines.push(
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${escapeIcsText(summary)}`,
      `TRIGGER:${trigger}`,
      'END:VALARM',
    );
  });

  lines.push('END:VEVENT');
  return lines.join('\r\n');
}

export function downloadIcsFile(filename, events) {
  const safeEvents = Array.isArray(events) ? events.filter(Boolean) : [];
  if (safeEvents.length === 0) return false;

  const content = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Sahabat Bumil//Pendamping Kehamilan//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...safeEvents,
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.ics') ? filename : `${filename}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

/**
 * Export all active daily supplements as recurring daily calendar reminders.
 */
export function exportSupplementsToCalendar(activeReminders = [], daysCount = 90) {
  const now = new Date();
  const events = activeReminders.map((item) => {
    const [hRaw, mRaw] = String(item.time || '08:00').split(':');
    const h = Math.max(0, Math.min(23, parseInt(hRaw, 10) || 8));
    const m = Math.max(0, Math.min(59, parseInt(mRaw, 10) || 0));
    const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0);

    return buildVEvent({
      uid: `bumilceria-supp-${item.id}@bumilceria.local`,
      summary: `Minum ${item.name} (Sahabat Bumil)`,
      description: [
        item.dose ? `Dosis: ${item.dose}` : '',
        item.trimesterNote || '',
        'Semangat menjaga kesehatan Mama dan si Kecil hari ini!',
      ]
        .filter(Boolean)
        .join('\n'),
      startDate,
      durationMinutes: 15,
      rrule: `FREQ=DAILY;COUNT=${Math.max(14, Math.min(280, daysCount))}`,
      alarms: ['-PT5M'],
    });
  });

  return downloadIcsFile('bumil-ceria-jadwal-suplemen.ics', events);
}

/**
 * Export a single doctor appointment or checkup to device calendar.
 */
export function exportAppointmentToCalendar({
  title = 'Jadwal Kontrol Kehamilan',
  dateStr,
  timeStr = '09:00',
  location = '',
  description = '',
}) {
  if (!dateStr) return false;
  const [y, mo, d] = String(dateStr).split('-').map(Number);
  if (!y || !mo || !d) return false;
  const [h, m] = String(timeStr || '09:00').split(':').map((v) => parseInt(v, 10) || 0);
  const startDate = new Date(y, mo - 1, d, h, m, 0);

  const event = buildVEvent({
    uid: `bumilceria-appt-${Date.now()}@bumilceria.local`,
    summary: `${title} (Sahabat Bumil)`,
    location,
    description:
      description || 'Jangan lupa bawa Buku KIA, hasil lab/USG sebelumnya, dan daftar pertanyaan untuk dokter ya Ma.',
    startDate,
    durationMinutes: 60,
    alarms: ['-P1D', '-PT1H'],
  });

  return downloadIcsFile(`bumil-ceria-kontrol-${dateStr}.ics`, [event]);
}

/**
 * Export an upcoming USG milestone based on HPHT and milestone target week.
 */
export function exportUsgMilestoneToCalendar({ usg, hpht }) {
  if (!usg || !hpht) return false;
  const [y, mo, d] = String(hpht).split('-').map(Number);
  if (!y || !mo || !d) return false;
  const targetWeek = usg.weekRange?.[0] || 12;
  const targetDate = new Date(y, mo - 1, d + targetWeek * 7, 9, 0, 0);

  const event = buildVEvent({
    uid: `bumilceria-usg-${usg.id}@bumilceria.local`,
    summary: `Jadwal ${usg.title} (${usg.weekLabel}) - Sahabat Bumil`,
    description: `${usg.description}\n\nYang diperiksa: ${usg.whatToExpect}`,
    startDate: targetDate,
    durationMinutes: 60,
    alarms: ['-P2D', '-PT2H'],
  });

  return downloadIcsFile(`bumil-ceria-${usg.id}.ics`, [event]);
}

/**
 * Export Papa's daily "Talk to Baby" reminder as a recurring calendar event.
 */
export function exportPapaTalkToCalendar({
  timeStr = '20:00',
  babyLabel = 'Si Kecil',
  daysCount = 120,
}) {
  const now = new Date();
  const [hRaw, mRaw] = String(timeStr || '20:00').split(':');
  const h = Math.max(0, Math.min(23, parseInt(hRaw, 10) || 20));
  const m = Math.max(0, Math.min(59, parseInt(mRaw, 10) || 0));
  const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0);

  const event = buildVEvent({
    uid: `sahabatbumil-papa-talk-${h}${m}@sahabatbumil.local`,
    summary: `Waktunya Papa Menyapa ${babyLabel} (Sahabat Bumil)`,
    description:
      'Luangkan 5-10 menit dekat perut Mama untuk menyapa lembut, bercerita, atau membacakan doa agar Si Kecil makin akrab dengan suara Papa.',
    startDate,
    durationMinutes: 15,
    rrule: `FREQ=DAILY;COUNT=${Math.max(14, Math.min(200, daysCount))}`,
    alarms: ['-PT5M'],
  });

  return downloadIcsFile('sahabat-bumil-papa-bicara-bayi.ics', [event]);
}

/**
 * Export a single custom weekly task/reminder (USG, kontrol, yoga, dll.) to device calendar.
 */
export function exportCustomTaskToCalendar({ task, hpht }) {
  if (!task?.title) return false;

  let startDate = null;
  const [hRaw, mRaw] = String(task.time || '09:00').split(':');
  const h = Math.max(0, Math.min(23, parseInt(hRaw, 10) || 9));
  const m = Math.max(0, Math.min(59, parseInt(mRaw, 10) || 0));

  if (task.date) {
    const [y, mo, d] = String(task.date).split('-').map(Number);
    if (y && mo && d) {
      startDate = new Date(y, mo - 1, d, h, m, 0);
    }
  } else if (hpht) {
    const [y, mo, d] = String(hpht).split('-').map(Number);
    if (y && mo && d) {
      const targetWeek = Math.max(1, Math.min(40, parseInt(task.week, 10) || 1));
      startDate = new Date(y, mo - 1, d + (targetWeek - 1) * 7, h, m, 0);
    }
  }

  if (!startDate) {
    const now = new Date();
    startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0);
  }

  const event = buildVEvent({
    uid: `sahabatbumil-custom-${task.id || Date.now()}@sahabatbumil.local`,
    summary: `${task.title} (Mg ${task.week || 1} - Sahabat Bumil)`,
    description: [
      `Minggu ke-${task.week || 1}`,
      task.notes ? `Catatan: ${task.notes}` : '',
    ]
      .filter(Boolean)
      .join('\n'),
    startDate,
    durationMinutes: 45,
    alarms: ['-P1D', '-PT30M'],
  });

  const safeSlug = String(task.title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32) || 'jadwal';

  return downloadIcsFile(`sahabat-bumil-mg${task.week || 1}-${safeSlug}.ics`, [event]);
}

const ICS_BYDAY = {
  0: 'SU',
  1: 'MO',
  2: 'TU',
  3: 'WE',
  4: 'TH',
  5: 'FR',
  6: 'SA',
};

/**
 * Export Mama's prenatal yoga weekly reminder schedule as a recurring .ics calendar event.
 */
export function exportYogaReminderToCalendar({
  timeStr = '07:30',
  days = [1, 3, 5, 0],
  weeksCount = 16,
}) {
  const now = new Date();
  const [hRaw, mRaw] = String(timeStr || '07:30').split(':');
  const h = Math.max(0, Math.min(23, parseInt(hRaw, 10) || 7));
  const m = Math.max(0, Math.min(59, parseInt(mRaw, 10) || 30));
  const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0);

  const validDays = (Array.isArray(days) ? days : [])
    .map((d) => ICS_BYDAY[d])
    .filter(Boolean);
  const count = Math.max(8, Math.min(120, (validDays.length || 3) * weeksCount));
  const rrule =
    validDays.length > 0 && validDays.length < 7
      ? `FREQ=WEEKLY;BYDAY=${validDays.join(',')};COUNT=${count}`
      : `FREQ=DAILY;COUNT=${Math.min(120, weeksCount * 7)}`;

  const event = buildVEvent({
    uid: `sahabatbumil-yoga-${h}${m}@sahabatbumil.local`,
    summary: 'Waktunya Yoga Prenatal Aman (Sahabat Bumil)',
    description:
      'Luangkan 10-20 menit peregangan lembut & latihan napas untuk mengurangi pegal punggung, melenturkan panggul, dan menenangkan Mama & Si Kecil.',
    startDate,
    durationMinutes: 20,
    rrule,
    alarms: ['-PT10M'],
  });

  return downloadIcsFile('sahabat-bumil-jadwal-yoga.ics', [event]);
}
