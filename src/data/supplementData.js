/**
 * Suplemen & Vitamin Kehamilan (Adaptif per Trimester).
 *
 * Dosis mengacu pada rekomendasi WHO Antenatal Care 2016, ACOG (Nutrition During Pregnancy),
 * NIH Office of Dietary Supplements, dan program Kemenkes RI (Buku KIA: TTD minimal 90 tablet,
 * transisi ke MMS 15 zat gizi mikro). Ini panduan umum, bukan resep. Dosis final selalu mengikuti
 * hasil pemeriksaan dokter atau bidan.
 */

export const SUPPLEMENT_SOURCES = [
  'WHO, Rekomendasi Antenatal Care 2016 (zat besi, asam folat, kalsium)',
  'ACOG, Nutrition During Pregnancy (vitamin D, DHA, yodium, vitamin B6)',
  'Kemenkes RI, Buku KIA dan program TTD / MMS ibu hamil',
  'NIH Office of Dietary Supplements, Prenatal Vitamins dan batas atas konsumsi aman',
];

export const TRIMESTER_SUPPLEMENT_FOCUS = {
  1: {
    title: 'Fokus Trimester 1: Tabung Saraf & Ramah Lambung',
    summary:
      'Prioritas utama di awal kehamilan adalah Asam Folat dan Vitamin D. Jika sedang mual atau bedrest, jangan paksa minum tablet berukuran besar sekaligus; Kalsium dan DHA umumnya mulai diprioritaskan di Trimester 2.',
    tip: 'Jika TTD memicu mual, minum malam menjelang tidur atau konsultasikan ke dokter/bidan.',
  },
  2: {
    title: 'Fokus Trimester 2: Pertumbuhan Tulang, Darah & Otak',
    summary:
      'Mual biasanya mulai mereda sementara kebutuhan darah, tulang, dan sel saraf janin melonjak. Saatnya rutin TTD/MMS, Kalsium (beri jeda 2 jam dari zat besi), DHA, dan Vitamin D.',
    tip: 'Pisahkan jam minum Kalsium (siang/sore) dan TTD/MMS (malam) minimal 2 jam.',
  },
  3: {
    title: 'Fokus Trimester 3: Simpanan Besi, Otak & Siap Bersalin',
    summary:
      'Puncak perkembangan otak janin dan persiapan cadangan darah untuk persalinan. Pastikan TTD (kejar target minimal 90 tablet Buku KIA), Kalsium, DHA, dan Vitamin D berjalan teratur.',
    tip: 'Jika konsumsi kurma dan makanan tinggi serat, bantu cegah sembelit akibat zat besi.',
  },
};

export const SUPPLEMENTS = [
  {
    id: 'folat',
    name: 'Asam Folat',
    dose: '400 mcg per hari',
    defaultTime: '07:30',
    defaultEnabledByTrimester: { 1: true, 2: true, 3: false },
    kind: 'inti',
    focus: 'Prioritas utama di trimester 1 untuk tabung saraf',
    trimesters: [1, 2],
    trimesterNotes: {
      1: 'Wajib diprioritaskan setiap hari di Trimester 1 untuk mencegah cacat tabung saraf janin.',
      2: 'Masih bermanfaat di Trimester 2; boleh dimatikan bila sudah tercakup 400 mcg di dalam TTD/MMS.',
      3: 'Umumnya sudah tercakup dalam TTD atau MMS di Trimester 3. Aktifkan hanya bila diresepkan terpisah.',
    },
    why: 'Membantu pembentukan sel dan DNA, serta mencegah cacat tabung saraf (spina bifida) pada janin. Paling kritis di minggu-minggu awal.',
    howToTake: 'Pagi hari, dengan atau tanpa makan. Idealnya mulai sebelum hamil dan lanjut sampai akhir trimester 1.',
    cautions: [
      'Banyak TTD dan MMS sudah memuat 400 mcg asam folat. Cek kemasan, lalu matikan pengingat ini jika sudah tercakup agar tidak dobel.',
      'Dosis tinggi (misalnya 4 sampai 5 mg) hanya atas resep dokter, misalnya pada riwayat cacat tabung saraf, diabetes, atau obat anti kejang.',
      'Tanpa resep, jangan melebihi 1.000 mcg per hari dari suplemen.',
    ],
    foods: 'Bayam, brokoli, kacang-kacangan, alpukat, jeruk',
  },
  {
    id: 'ttd',
    name: 'Tablet Tambah Darah (TTD)',
    dose: '1 tablet per hari (umumnya 60 mg zat besi + 400 mcg asam folat)',
    defaultTime: '21:00',
    defaultEnabledByTrimester: { 1: true, 2: true, 3: true },
    kind: 'inti',
    focus: 'Target Buku KIA: minimal 90 tablet selama hamil',
    trimesters: [1, 2, 3],
    trimesterNotes: {
      1: 'Mulai rutin; jika mual berat di TM 1, minum malam sebelum tidur atau tanyakan bidan/dokter.',
      2: 'Sangat penting di TM 2 karena volume darah Mama meningkat cepat. Beri jeda 2 jam dari Kalsium.',
      3: 'Prioritas utama TM 3 untuk kejar minimal 90 tablet Buku KIA dan cegah anemia saat melahirkan.',
    },
    why: 'Volume darah ibu naik sekitar 50 persen. Zat besi dibutuhkan untuk hemoglobin agar oksigen cukup untuk janin, dan mencegah anemia, bayi lahir rendah berat badan, serta persalinan prematur.',
    howToTake: 'Malam sebelum tidur atau minimal 2 jam setelah makan. Minum dengan air putih atau air jeruk (vitamin C membantu penyerapan).',
    cautions: [
      'Hindari minum bersama teh, kopi, atau susu. Beri jeda 1 sampai 2 jam.',
      'Beri jeda minimal 2 jam dari suplemen kalsium.',
      'Feses menghitam dan sembelit itu umum. Perbanyak serat dan air putih. Jika mual berat, tanyakan bidan soal waktu minum atau jenis lain.',
      'Jika memakai MMS, jangan minum TTD di hari yang sama.',
    ],
    foods: 'Daging merah, hati ayam, telur, tempe, sayuran hijau tua',
  },
  {
    id: 'mms',
    name: 'Multi Mikronutrien (MMS)',
    dose: '1 tablet per hari (15 zat gizi mikro)',
    defaultTime: '21:00',
    defaultEnabledByTrimester: { 1: false, 2: false, 3: false },
    kind: 'alternatif',
    focus: 'Pengganti TTD dari Kemenkes, pilih salah satu',
    trimesters: [1, 2, 3],
    trimesterNotes: {
      1: 'Praktis di TM 1 jika mendapat MMS dari Puskesmas/dokter karena cukup 1 tablet mencakup 15 mikronutrien.',
      2: 'Gunakan sebagai pengganti TTD sepanjang TM 2. Tetap beri jeda 2 jam dari Kalsium.',
      3: 'Lanjutkan rutin hingga melahirkan (target 180 tablet). Jangan digabung dengan TTD.',
    },
    why: 'Tablet MMS standar Kemenkes memuat antara lain asam folat 400 mcg, zat besi 30 mg, yodium 150 mcg, vitamin D 200 IU, serta vitamin A, C, E, B kompleks, zinc, tembaga, dan selenium.',
    howToTake: '1 tablet per hari, setelah makan, dengan air putih. Dikonsumsi rutin sepanjang kehamilan.',
    cautions: [
      'Pilih salah satu: MMS atau TTD. Jangan minum keduanya di hari yang sama agar zat besi tidak berlebih.',
      'Jika pakai MMS, pengingat asam folat dan yodium terpisah biasanya tidak perlu.',
      'Beri jeda minimal 2 jam dari suplemen kalsium.',
    ],
    foods: 'Tetap lengkapi dengan makanan bergizi seimbang',
  },
  {
    id: 'kalsium',
    name: 'Kalsium',
    dose: 'Total sekitar 1.000 mg per hari dari makanan dan suplemen (remaja 1.300 mg)',
    defaultTime: '15:00',
    defaultEnabledByTrimester: { 1: false, 2: true, 3: true },
    kind: 'inti',
    focus: 'Prioritas Trimester 2 dan 3 untuk tulang janin & cegah preeklamsia',
    trimesters: [2, 3],
    trimesterNotes: {
      1: 'Di TM 1 umumnya cukup dari makanan harian dulu agar tidak memperberat mual; mulai rutin di TM 2 (kecuali diresepkan dokter lebih awal).',
      2: 'Mulai rutin di TM 2 saat tulang janin mengeras dan untuk membantu menurunkan risiko preeklamsia.',
      3: 'Kebutuhan puncak di TM 3 untuk pengerasan tulang/gigi janin dan membantu mengurangi kram kaki Mama.',
    },
    why: 'Membentuk tulang, gigi, jantung, dan otot janin. Jika asupan kurang, kalsium diambil dari tulang ibu. WHO menganjurkan suplemen kalsium 1,5 sampai 2 g per hari di wilayah dengan asupan kalsium rendah untuk menurunkan risiko preeklamsia.',
    howToTake: 'Siang atau sore setelah makan. Bagi dosis, maksimal sekitar 500 mg per kali minum agar terserap baik.',
    cautions: [
      'Wajib beri jeda minimal 2 jam dari TTD atau MMS karena kalsium menghambat penyerapan zat besi.',
      'Dosis suplemen mengikuti anjuran dokter atau bidan, terutama bila ada riwayat batu ginjal.',
    ],
    foods: 'Susu, yogurt, keju, ikan teri, tahu, tempe, sayuran hijau',
  },
  {
    id: 'vitd',
    name: 'Vitamin D',
    dose: '600 IU (15 mcg) per hari',
    defaultTime: '08:00',
    defaultEnabledByTrimester: { 1: true, 2: true, 3: true },
    kind: 'inti',
    focus: 'Membantu penyerapan kalsium dan imunitas sepanjang kehamilan',
    trimesters: [1, 2, 3],
    trimesterNotes: {
      1: 'Dukung daya tahan tubuh dan perkembangan awal plasenta. Sediaan kapsul lunak biasanya mudah ditelan saat mual.',
      2: 'Bekerja sama dengan Kalsium untuk pembentukan tulang janin di TM 2.',
      3: 'Menjaga kadar vitamin D ibu dan cadangan awal bayi baru lahir menjelang persalinan.',
    },
    why: 'Membantu tubuh menyerap kalsium dan fosfor, mendukung tulang dan gigi janin, serta daya tahan tubuh. Kadar cukup berkaitan dengan risiko preeklamsia dan diabetes gestasional yang lebih rendah.',
    howToTake: 'Pagi bersama sarapan yang mengandung sedikit lemak agar terserap. Tambah sinar matahari pagi 10 sampai 15 menit sebelum jam 9.',
    cautions: [
      'Batas atas aman umumnya 4.000 IU per hari. Dosis lebih tinggi hanya jika diresepkan karena hasil lab menunjukkan kekurangan.',
      'Cek apakah prenatal atau MMS Anda sudah memuat vitamin D.',
    ],
    foods: 'Ikan berlemak (salmon, sarden), kuning telur, susu yang difortifikasi',
  },
  {
    id: 'dha',
    name: 'DHA / Omega-3',
    dose: '200 sampai 300 mg DHA per hari',
    defaultTime: '12:30',
    defaultEnabledByTrimester: { 1: false, 2: true, 3: true },
    kind: 'inti',
    focus: 'Prioritas Trimester 2 dan 3 untuk otak dan mata janin',
    trimesters: [2, 3],
    trimesterNotes: {
      1: 'Di TM 1 masih opsional (sering terasa amis saat mual); cukup dari ikan matang jika selera, lalu rutin di TM 2.',
      2: 'Mulai rutin di TM 2 saat jaringan otak dan retina mata janin mulai terbentuk pesat.',
      3: 'Sangat penting di TM 3 karena laju pertumbuhan otak dan sistem saraf janin mencapai puncaknya.',
    },
    why: 'DHA adalah komponen struktur otak dan retina janin. Asupan cukup mendukung perkembangan kognitif dan penglihatan, dan dapat membantu menurunkan risiko persalinan prematur dini.',
    howToTake: 'Bersama makan siang agar tidak terasa amis dan lebih terserap. Pilih produk yang dimurnikan atau berbasis alga.',
    cautions: [
      'Pilih ikan rendah merkuri (salmon, sarden, kembung, lele). Hindari hiu, todak, dan tuna berukuran besar.',
      'Jika sedang memakai obat pengencer darah atau akan operasi, tanyakan dokter dahulu.',
    ],
    foods: 'Ikan kembung, sarden, salmon, ikan teri, kenari',
  },
  {
    id: 'yodium',
    name: 'Yodium',
    dose: '150 mcg per hari (total makanan dan suplemen sekitar 220 sampai 250 mcg)',
    defaultTime: '08:00',
    defaultEnabledByTrimester: { 1: false, 2: false, 3: false },
    kind: 'sesuai kebutuhan',
    focus: 'Perkembangan otak janin dan fungsi tiroid ibu',
    trimesters: [1, 2, 3],
    trimesterNotes: {
      1: 'Penting untuk hormon tiroid awal; aktifkan bila tidak minum MMS/prenatal yang memuat yodium.',
      2: 'Lanjutkan garam beryodium dan aktifkan pengingat bila mendapat resep suplemen yodium terpisah.',
      3: 'Tetap jaga asupan garam beryodium dan ikan laut matang hingga persalinan dan menyusui.',
    },
    why: 'Dibutuhkan untuk hormon tiroid ibu yang menunjang perkembangan otak dan saraf janin sejak awal. Kekurangan yodium berat berisiko pada gangguan kecerdasan anak.',
    howToTake: 'Pagi setelah makan. Gunakan garam beryodium untuk memasak sebagai dasar asupan.',
    cautions: [
      'MMS dan banyak prenatal sudah memuat yodium 150 mcg. Aktifkan hanya jika Anda memakai suplemen yodium terpisah.',
      'Jika punya penyakit tiroid, konsultasikan dosis dengan dokter.',
    ],
    foods: 'Garam beryodium, ikan laut, telur, susu, udang',
  },
  {
    id: 'b6',
    name: 'Vitamin B6',
    dose: '10 sampai 25 mg, 3 sampai 4 kali sehari, hanya atas anjuran dokter',
    defaultTime: '07:00',
    defaultEnabledByTrimester: { 1: false, 2: false, 3: false },
    kind: 'sesuai kebutuhan',
    focus: 'Khusus Trimester 1 bila mual muntah mengganggu',
    trimesters: [1],
    trimesterNotes: {
      1: 'Relevan khusus di TM 1 bila mual mengganggu aktivitas (aktifkan jika diresepkan dokter/bidan).',
      2: 'Biasanya tidak perlu lagi di TM 2 kecuali mual masih berlanjut atas arahan dokter.',
      3: 'Umumnya tidak diperlukan sebagai suplemen terpisah di TM 3.',
    },
    why: 'ACOG memasukkan vitamin B6 sebagai pilihan awal untuk meredakan mual muntah kehamilan, sering dipadukan dengan penanganan non obat seperti makan porsi kecil dan jahe.',
    howToTake: 'Ikuti jadwal dari dokter atau bidan. Satu pengingat di sini bisa dipakai sebagai pemicu dosis pertama.',
    cautions: [
      'Jangan memulai sendiri bila mual ringan. Coba dulu makan sedikit tapi sering, rebusan jahe, dan istirahat cukup.',
      'Batas atas aman umumnya 100 mg per hari untuk dewasa. Jangan menambah dosis tanpa arahan.',
    ],
    foods: 'Pisang, kentang, ayam, ikan, kacang-kacangan',
  },
];

export const SUPPLEMENT_SAFETY_NOTES = [
  'Vitamin A dalam bentuk retinol dosis tinggi (di atas 10.000 IU atau 3.000 mcg per hari) dapat membahayakan janin. Hindari suplemen vitamin A terpisah tanpa resep.',
  'Aspirin dosis rendah hanya untuk ibu dengan risiko preeklamsia tinggi dan wajib atas resep dokter kandungan. Jangan dikonsumsi sendiri.',
  'Obat atau suplemen resep lain (misalnya heparin atau progesteron) bisa ditambahkan lewat pengingat khusus di bawah.',
  'Suplemen herbal dan jamu tidak otomatis aman untuk ibu hamil. Tanyakan dokter atau bidan sebelum memulai.',
  'Bawa semua suplemen yang diminum ke setiap kontrol kehamilan agar dosis total bisa dicek.',
];

const SUPPLEMENT_MAP = Object.fromEntries(SUPPLEMENTS.map((s) => [s.id, s]));

export function getSupplementById(id) {
  return SUPPLEMENT_MAP[id] || null;
}

export function getTrimesterSupplementFocus(trimesterNumber = 1) {
  return TRIMESTER_SUPPLEMENT_FOCUS[trimesterNumber] || TRIMESTER_SUPPLEMENT_FOCUS[1];
}

export const TIME_SLOTS = [
  { id: 'pagi', label: 'Pagi', from: 0, to: 11 * 60 },
  { id: 'siang', label: 'Siang dan Sore', from: 11 * 60, to: 18 * 60 },
  { id: 'malam', label: 'Malam', from: 18 * 60, to: 24 * 60 },
];

export function timeToMinutes(timeStr) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(String(timeStr || ''));
  if (!match) return null;
  const hours = Math.min(23, parseInt(match[1], 10));
  const minutes = Math.min(59, parseInt(match[2], 10));
  return hours * 60 + minutes;
}

export function getSlotForTime(timeStr) {
  const mins = timeToMinutes(timeStr);
  if (mins === null) return TIME_SLOTS[0];
  return TIME_SLOTS.find((slot) => mins >= slot.from && mins < slot.to) || TIME_SLOTS[0];
}

/**
 * Merge static supplements and user custom reminders with saved settings into a flat, sorted list.
 * Default enabled state adapts automatically to the current trimester unless manually toggled.
 */
export function buildReminderList(settings, trimesterNumber = 1) {
  const enabledMap = settings?.enabled || {};
  const timeMap = settings?.times || {};
  const customList = Array.isArray(settings?.custom) ? settings.custom : [];
  const tm = [1, 2, 3].includes(trimesterNumber) ? trimesterNumber : 1;

  const builtIn = SUPPLEMENTS.map((def) => {
    const defaultForTrimester = Boolean(def.defaultEnabledByTrimester?.[tm]);
    return {
      id: def.id,
      name: def.name,
      dose: def.dose,
      time: timeMap[def.id] || def.defaultTime,
      enabled: enabledMap[def.id] ?? defaultForTrimester,
      isCustom: false,
      relevantNow: def.trimesters.includes(tm),
      recommendedNow: defaultForTrimester,
      trimesterNote: def.trimesterNotes?.[tm] || def.focus,
      def,
    };
  });

  const custom = customList.map((c) => ({
    id: c.id,
    name: c.name,
    dose: c.dose || '',
    time: timeMap[c.id] || c.time || '09:00',
    enabled: enabledMap[c.id] ?? true,
    isCustom: true,
    relevantNow: true,
    recommendedNow: true,
    trimesterNote: '',
    def: null,
  }));

  return [...builtIn, ...custom].sort(
    (a, b) => (timeToMinutes(a.time) ?? 0) - (timeToMinutes(b.time) ?? 0),
  );
}

const IRON_IDS = ['ttd', 'mms'];
const MIN_GAP_MINUTES = 120;

/**
 * Flag calcium scheduled within 2 hours of iron (TTD / MMS), since calcium blocks iron absorption.
 */
export function getTimingConflicts(reminders) {
  const active = reminders.filter((r) => r.enabled);
  const calcium = active.find((r) => r.id === 'kalsium');
  if (!calcium) return [];
  const calciumMins = timeToMinutes(calcium.time);
  if (calciumMins === null) return [];

  return active
    .filter((r) => IRON_IDS.includes(r.id))
    .filter((iron) => {
      const ironMins = timeToMinutes(iron.time);
      return ironMins !== null && Math.abs(ironMins - calciumMins) < MIN_GAP_MINUTES;
    })
    .map((iron) => ({
      ids: [calcium.id, iron.id],
      message: `Jadwal Kalsium (${calcium.time}) terlalu dekat dengan ${iron.name} (${iron.time}). Beri jeda minimal 2 jam agar zat besi tetap terserap.`,
    }));
}

/**
 * Flag taking TTD and MMS together in one day (double iron).
 */
export function getDuplicateWarnings(reminders) {
  const active = reminders.filter((r) => r.enabled);
  const warnings = [];
  if (active.some((r) => r.id === 'ttd') && active.some((r) => r.id === 'mms')) {
    warnings.push(
      'TTD dan MMS sama-sama aktif. Pilih salah satu agar zat besi tidak berlebih.',
    );
  }
  return warnings;
}
