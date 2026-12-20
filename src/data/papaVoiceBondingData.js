/**
 * Medically grounded fetal hearing stages & daily voice bonding prompts for Papa.
 * Educational guidance based on general obstetrics / ACOG / Buku KIA milestones.
 */

export const RECOMMENDED_HEARING_START_WEEK = 18;
export const VOICE_RECOGNITION_WEEK = 24;

export const FETAL_HEARING_STAGES = [
  {
    id: 'preparing',
    minWeek: 1,
    maxWeek: 17,
    canHear: false,
    badge: 'Persiapan Pendengaran',
    headline: 'Struktur telinga Si Kecil sedang terbentuk',
    summary:
      'Si Kecil umumnya mulai bisa mendengar suara sekitar minggu ke-18. Papa sudah bisa mulai membiasakan menyapa lembut dan menyiapkan pengingat harian dari sekarang.',
    tip: 'Dekatkan tangan hangat Papa ke perut Mama sambil berdoa pelan agar menjadi kebiasaan manis sebelum minggu ke-18.',
  },
  {
    id: 'early_hearing',
    minWeek: 18,
    maxWeek: 23,
    canHear: true,
    badge: 'Mulai Bisa Mendengar',
    headline: 'Saatnya rutin berbicara dengan Si Kecil!',
    summary:
      'Di usia minggu 18 sampai 23, tulang pendengaran kecil mulai aktif. Si Kecil mulai mendengar detak jantung Mama dan suara lembut dari luar rahim.',
    tip: 'Berbicaralah dengan nada rendah, tenang, dan dekat sekitar 15-20 cm dari perut Mama selama 5-10 menit setiap hari.',
  },
  {
    id: 'recognizing',
    minWeek: 24,
    maxWeek: 27,
    canHear: true,
    badge: 'Mengenali Suara Papa',
    headline: 'Suara rendah Papa paling mudah menembus rahim',
    summary:
      'Pendengaran Si Kecil makin tajam di usia 24-27 minggu. Frekuensi suara ayah yang lebih rendah lebih jernih melewati cairan ketuban dan membantu bonding sejak dini.',
    tip: 'Ulangi sapaan khas Papa setiap malam di jam yang sama agar Si Kecil mulai akrab dengan pola suara Papa.',
  },
  {
    id: 'responding',
    minWeek: 28,
    maxWeek: 42,
    canHear: true,
    badge: 'Aktif Merespons Suara',
    headline: 'Si Kecil sudah hafal dan merespons suara Papa',
    summary:
      'Memasuki Trimester 3, Si Kecil mengenali suara Papa dan sering merespons dengan gerakan lembut atau menjadi lebih tenang saat disapa.',
    tip: 'Ajak ngobrol sambil mengelus perut Mama dengan lembut, lalu rasakan apakah Si Kecil membalas dengan gerakan halus.',
  },
];

export const PAPA_VOICE_PROMPTS = [
  {
    id: 'vp-1',
    category: 'Sapaan Hangat',
    title: 'Perkenalkan suara Papa',
    script:
      'Assalamualaikum nak, ini suara Papa. Sehat-sehat terus di dalam perut Mama ya. Papa sayang sekali sama kamu dan Mama.',
  },
  {
    id: 'vp-2',
    category: 'Doa & Harapan',
    title: 'Doa kesehatan dan keselamatan',
    script:
      'Ya Allah, jaga dan tumbuhkan anak kami dengan sempurna, sehat jasmani rohani, dan mudahkan persalinannya kelak. Aamiin.',
  },
  {
    id: 'vp-3',
    category: 'Cerita Harian',
    title: 'Ceritakan aktivitas Papa hari ini',
    script:
      'Hari ini Papa habis kerja dan sudah tidak sabar pulang ketemu Mama dan kamu. Nanti kalau sudah lahir, kita jalan pagi bareng ya nak.',
  },
  {
    id: 'vp-4',
    category: 'Sapaan Hangat',
    title: 'Apresiasi Mama di depan Si Kecil',
    script:
      'Nak, Mama hebat banget lho hari ini sudah jaga kamu dengan sabar. Kita sama-sama bikin Mama bahagia dan nyaman terus ya.',
  },
  {
    id: 'vp-5',
    category: 'Murottal & Shalawat',
    title: 'Bacakan ayat pendek atau shalawat',
    script:
      'Bacakan Al-Fatihah, Al-Ikhlas, Al-Falaq, An-Nas, atau shalawat dengan suara pelan dan ritme tenang dekat perut Mama.',
  },
  {
    id: 'vp-6',
    category: 'Cerita Harian',
    title: 'Kenalkan nama panggilan keluarga',
    script:
      'Halo sayang, ini Papa, yang sedang dipeluk ini Mama. Semua keluarga di rumah sudah menantikan kehadiran kamu dengan penuh cinta.',
  },
  {
    id: 'vp-7',
    category: 'Doa & Harapan',
    title: 'Doa akhlak mulia & penyejuk mata',
    script:
      'Rabbana hablana min azwajina wa dzurriyyatina qurrata a\'yun. Jadilah anak yang saleh/salehah, lembut hatinya, dan membawa berkah.',
  },
  {
    id: 'vp-8',
    category: 'Sapaan Hangat',
    title: 'Momen tenang sebelum tidur',
    script:
      'Sudah malam nak, waktunya istirahat bareng Mama. Tidur yang nyenyak ya, besok pagi kita sapa lagi sambil berjemur.',
  },
  {
    id: 'vp-9',
    category: 'Cerita Harian',
    title: 'Cerita tempat favorit Papa & Mama',
    script:
      'Ceritakan satu kenangan indah Papa dan Mama atau tempat yang ingin kalian kunjungi bertiga nanti setelah Si Kecil lahir.',
  },
  {
    id: 'vp-10',
    category: 'Murottal & Shalawat',
    title: 'Dzikir lembut 3 menit',
    script:
      'Ucapkan Subhanallah, Alhamdulillah, Allahu Akbar dengan suara rendah dan tenang sambil menempelkan telapak tangan hangat di perut Mama.',
  },
];

export const DEFAULT_PAPA_VOICE_BONDING = {
  enabled: true,
  time: '20:00',
  startEarly: false,
  logs: {},
};

/**
 * Return fetal hearing developmental stage for the given pregnancy week.
 */
export function getFetalHearingStage(week = 1) {
  const safeWeek = Math.max(1, Math.min(42, Number(week) || 1));
  return (
    FETAL_HEARING_STAGES.find((stage) => safeWeek >= stage.minWeek && safeWeek <= stage.maxWeek) ||
    FETAL_HEARING_STAGES[0]
  );
}

/**
 * Return how many weeks remain until the recommended hearing milestone (week 18).
 */
export function getWeeksUntilHearing(week = 1) {
  const safeWeek = Math.max(1, Number(week) || 1);
  return Math.max(0, RECOMMENDED_HEARING_START_WEEK - safeWeek);
}

/**
 * Whether Papa's voice reminder should actively trigger at this pregnancy week.
 */
export function isVoiceReminderActiveForWeek(settings, week = 1) {
  if (!settings?.enabled) return false;
  const safeWeek = Math.max(1, Number(week) || 1);
  if (safeWeek >= RECOMMENDED_HEARING_START_WEEK) return true;
  return Boolean(settings.startEarly);
}

/**
 * Pick a deterministic daily conversation prompt, shifted by optional manual shuffle offset.
 */
export function getDailyVoicePrompt(dateStr = '', offset = 0) {
  const daySeed = String(dateStr || '')
    .split('-')
    .reduce((acc, part) => acc + (parseInt(part, 10) || 0), 0);
  const idx = (daySeed + Math.max(0, Number(offset) || 0)) % PAPA_VOICE_PROMPTS.length;
  return PAPA_VOICE_PROMPTS[idx];
}

/**
 * Calculate consecutive day streak and last-7-days count from voice bonding logs.
 */
export function getVoiceBondingStats(logs = {}, todayStr = '') {
  if (!logs || typeof logs !== 'object') {
    return { doneToday: false, streak: 0, last7Days: 0, totalDays: 0 };
  }

  const allDoneDates = Object.keys(logs).filter((d) => Boolean(logs[d]?.done || logs[d] === true));
  const doneToday = Boolean(todayStr && (logs[todayStr]?.done || logs[todayStr] === true));

  const baseDate = todayStr ? new Date(`${todayStr}T12:00:00`) : new Date();
  if (Number.isNaN(baseDate.getTime())) {
    return { doneToday, streak: doneToday ? 1 : 0, last7Days: doneToday ? 1 : 0, totalDays: allDoneDates.length };
  }

  const toYMD = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  let last7Days = 0;
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(baseDate);
    d.setDate(d.getDate() - i);
    const key = toYMD(d);
    if (logs[key]?.done || logs[key] === true) last7Days += 1;
  }

  let streak = 0;
  const startOffset = doneToday ? 0 : 1;
  for (let i = startOffset; i < 120; i += 1) {
    const d = new Date(baseDate);
    d.setDate(d.getDate() - i);
    const key = toYMD(d);
    if (logs[key]?.done || logs[key] === true) {
      streak += 1;
    } else {
      break;
    }
  }

  return {
    doneToday,
    streak,
    last7Days,
    totalDays: allDoneDates.length,
  };
}
