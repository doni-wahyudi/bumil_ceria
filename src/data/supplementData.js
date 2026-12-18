/**
 * Suplemen & Vitamin Kehamilan (Adaptif per Trimester).
 *
 * Dosis mengacu pada rekomendasi WHO Antenatal Care 2016, ACOG (Nutrition During Pregnancy),
 * NIH Office of Dietary Supplements, dan program Kemenkes RI (Buku KIA: TTD minimal 90 tablet,
 * transisi ke MMS 15 zat gizi mikro). Panduan umum ini menjadi teman pengingat harian;
 * dosis terbaik tetap mengikuti arahan dokter atau bidan yang memeriksa Mama.
 */

export const SUPPLEMENT_SOURCES = [
  'WHO, Rekomendasi Antenatal Care 2016 (zat besi, asam folat, kalsium)',
  'ACOG, Nutrition During Pregnancy (vitamin D, DHA, yodium, vitamin B6)',
  'Kemenkes RI, Buku KIA dan program TTD / MMS ibu hamil',
  'NIH Office of Dietary Supplements, Prenatal Vitamins dan batas atas konsumsi aman',
];

export const TRIMESTER_SUPPLEMENT_FOCUS = {
  1: {
    title: 'Fokus Trimester 1: Menjaga Awal Tumbuh Kembang & Ramah Lambung',
    summary:
      'Tubuh Mama sedang bekerja luar biasa di awal kehamilan ini. Prioritas utamanya cukup Asam Folat dan Vitamin D dulu ya. Bila sedang mual atau banyak istirahat, santai saja dan tidak perlu memaksa minum banyak tablet sekaligus; Kalsium dan DHA baru mulai diprioritaskan di Trimester 2.',
    tip: 'Kalau TTD terasa kurang nyaman di perut saat pagi, Mama bisa mencobanya di malam hari menjelang tidur atau ngobrol dengan bidan/dokter untuk pilihan yang lebih lembut.',
  },
  2: {
    title: 'Fokus Trimester 2: Menemani Tumbuh Pesat Tulang, Darah & Otak',
    summary:
      'Kabar baiknya, energi Mama biasanya mulai kembali di Trimester 2 ini. Saatnya perlahan merutinkan TTD/MMS, Kalsium, DHA, dan Vitamin D untuk mendukung tulang, darah, dan kecerdasan si Kecil.',
    tip: 'Supaya manfaatnya maksimal, yuk beri jarak sekitar 2 jam antara Kalsium (siang/sore) dan TTD/MMS (malam) ya Ma.',
  },
  3: {
    title: 'Fokus Trimester 3: Menabung Energi & Siap Menyambut Si Kecil',
    summary:
      'Sebentar lagi bertemu si Kecil! Di tahap ini, TTD (menuju minimal 90 tablet Buku KIA), Kalsium, DHA, dan Vitamin D membantu menjaga stamina Mama serta menyempurnakan tumbuh kembang otak dan tulang bayi.',
    tip: 'Minum air putih cukup dan tambahkan buah berserat atau kurma agar pencernaan Mama tetap terasa ringan.',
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
    focus: 'Teman setia awal kehamilan untuk tabung saraf si Kecil',
    trimesters: [1, 2],
    trimesterNotes: {
      1: 'Sangat baik diminum rutin setiap hari di Trimester 1 sebagai hadiah awal terbaik bagi saraf si Kecil.',
      2: 'Masih boleh dilanjutkan di Trimester 2; kalau sudah tercakup 400 mcg di dalam TTD/MMS, pengingat terpisah ini boleh dimatikan ya Ma.',
      3: 'Di Trimester 3 umumnya sudah tercakup di dalam TTD atau MMS. Cukup aktifkan bila dokter meresepkannya terpisah.',
    },
    why: 'Membantu pembentukan sel dan DNA, serta melindungi pembentukan tabung saraf si Kecil sejak minggu-minggu pertama.',
    howToTake: 'Nyaman diminum di pagi hari, boleh sebelum atau sesudah makan. Sangat baik mulai sebelum hamil dan lanjut sepanjang trimester 1.',
    cautions: [
      'Banyak TTD dan MMS sudah memuat 400 mcg asam folat. Mama bisa cek kemasannya lalu matikan pengingat ini jika sudah tercakup agar tidak dobel.',
      'Dosis khusus (misalnya 4 sampai 5 mg) diberikan dokter untuk kondisi tertentu seperti riwayat cacat tabung saraf, diabetes, atau pemakaian obat anti kejang.',
      'Tanpa anjuran khusus dari dokter, sebaiknya tetap di bawah 1.000 mcg per hari dari suplemen ya Ma.',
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
    focus: 'Target Buku KIA: minimal 90 tablet selama kehamilan',
    trimesters: [1, 2, 3],
    trimesterNotes: {
      1: 'Pelan-pelan mulai dibiasakan ya Ma; bila mual terasa berat, boleh diminum malam sebelum tidur atau tanyakan pilihan yang lebih nyaman ke bidan/dokter.',
      2: 'Sangat membantu menjaga kebugaran Mama karena volume darah meningkat pesat di Trimester 2. Beri jeda 2 jam dari Kalsium ya.',
      3: 'Semangat menuntaskan minimal 90 tablet Buku KIA ya Ma, agar tubuh bugar dan cadangan darah siap menyambut persalinan.',
    },
    why: 'Volume darah Mama meningkat sekitar 50 persen untuk mengantar oksigen ke si Kecil. Zat besi membantu menjaga energi Mama tetap bugar dan mendukung pertumbuhan berat badan bayi.',
    howToTake: 'Paling nyaman diminum malam sebelum tidur atau sekitar 2 jam setelah makan, ditemani air putih atau air jeruk agar penyerapannya makin baik.',
    cautions: [
      'Agar zat besinya terserap optimal, beri jeda 1 sampai 2 jam dari teh, kopi, atau susu ya Ma.',
      'Beri jeda minimal 2 jam dari suplemen kalsium agar keduanya bisa bekerja sama dengan baik.',
      'Warna feses yang lebih gelap atau BAB agak keras memang wajar terjadi saat minum zat besi. Perbanyak serat dan air putih, atau bicarakan dengan bidan bila terasa kurang nyaman.',
      'Bila Mama sudah rutin minum MMS, cukup salah satu saja ya agar asupan zat besinya tetap pas.',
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
    focus: 'Pilihan praktis pengganti TTD dari Kemenkes',
    trimesters: [1, 2, 3],
    trimesterNotes: {
      1: 'Praktis sekali di Trimester 1 jika Mama mendapat MMS dari Puskesmas/dokter karena cukup 1 tablet sudah mencakup 15 mikronutrien.',
      2: 'Bisa dilanjutkan sebagai pengganti TTD sepanjang Trimester 2. Tetap beri jeda sekitar 2 jam dari Kalsium ya Ma.',
      3: 'Lanjutkan dengan tenang hingga persalinan (target 180 tablet). Cukup pilih MMS saja tanpa perlu digabung TTD.',
    },
    why: 'Tablet MMS standar Kemenkes memuat 15 mikronutrien lengkap: asam folat 400 mcg, zat besi 30 mg, yodium 150 mcg, vitamin D 200 IU, serta vitamin A, C, E, B kompleks, zinc, tembaga, dan selenium.',
    howToTake: 'Cukup 1 tablet sehari setelah makan dengan air putih, rutin menemani perjalanan kehamilan Mama.',
    cautions: [
      'Pilih salah satu yang Mama gunakan, MMS atau TTD, agar asupan zat besi tetap seimbang dan nyaman di tubuh.',
      'Jika sudah minum MMS, biasanya pengingat asam folat dan yodium terpisah tidak perlu dinyalakan lagi.',
      'Beri jeda minimal 2 jam dari suplemen kalsium agar penyerapannya optimal.',
    ],
    foods: 'Tetap nikmati makanan harian bergizi seimbang sesuai selera Mama',
  },
  {
    id: 'kalsium',
    name: 'Kalsium',
    dose: 'Total sekitar 1.000 mg per hari dari makanan dan suplemen (remaja 1.300 mg)',
    defaultTime: '15:00',
    defaultEnabledByTrimester: { 1: false, 2: true, 3: true },
    kind: 'inti',
    focus: 'Teman kuat tulang si Kecil & menjaga tekanan darah di TM 2 dan 3',
    trimesters: [2, 3],
    trimesterNotes: {
      1: 'Di Trimester 1 santai dulu ya Ma, bisa dipenuhi dari makanan harian agar tidak memperberat mual. Nanti mulai rutin di Trimester 2 kecuali dokter menganjurkan lebih awal.',
      2: 'Saat yang tepat mulai rutin di Trimester 2 untuk menopang pengerasan tulang si Kecil sekaligus membantu menjaga tekanan darah Mama tetap stabil.',
      3: 'Di Trimester 3 kalsium sangat membantu menyempurnakan tulang dan gigi bayi serta mengurangi pegal atau kram kaki Mama.',
    },
    why: 'Membantu membentuk tulang, gigi, jantung, dan otot si Kecil sekaligus menjaga kesehatan tulang Mama. WHO juga menganjurkan kecukupan kalsium untuk membantu menurunkan risiko preeklamsia.',
    howToTake: 'Nyaman diminum siang atau sore setelah makan. Bila dosisnya besar, bagi maksimal sekitar 500 mg per kali minum agar tubuh mudah menyerapnya.',
    cautions: [
      'Beri jeda minimal 2 jam dari TTD atau MMS ya Ma, supaya kalsium tidak menghalangi penyerapan zat besi.',
      'Sesuaikan dosis dengan anjuran dokter atau bidan, terutama bila Mama pernah memiliki riwayat batu ginjal.',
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
    focus: 'Menjaga daya tahan tubuh & membantu serap kalsium',
    trimesters: [1, 2, 3],
    trimesterNotes: {
      1: 'Membantu menjaga daya tahan tubuh Mama sejak awal. Kapsul lunaknya biasanya kecil dan ramah ditelan saat mual.',
      2: 'Bekerja sama dengan Kalsium untuk membantu menguatkan tulang dan gigi si Kecil di Trimester 2.',
      3: 'Menjaga kebugaran Mama serta menjadi tabungan awal vitamin D yang baik untuk bayi saat lahir.',
    },
    why: 'Membantu tubuh menyerap kalsium dan fosfor, mendukung pertumbuhan tulang bayi, serta menjaga daya tahan tubuh dan kestabilan kehamilan Mama.',
    howToTake: 'Minum di pagi hari bersama sarapan agar terserap baik, dan nikmati hangatnya matahari pagi 10 sampai 15 menit sebelum jam 9 bila sempat.',
    cautions: [
      'Batas atas aman umumnya 4.000 IU per hari. Dosis lebih tinggi biasanya diberikan dokter berdasarkan hasil cek lab Vitamin D.',
      'Mama bisa cek label prenatal atau MMS apakah sudah memuat Vitamin D agar dosisnya pas.',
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
    focus: 'Nutrisi cerdas untuk otak dan mata si Kecil di TM 2 dan 3',
    trimesters: [2, 3],
    trimesterNotes: {
      1: 'Di Trimester 1 boleh santai dulu karena aromanya kadang terasa amis saat mual; penuhi dari ikan matang bila selera, lalu rutin di Trimester 2 ya Ma.',
      2: 'Mulai rutin di Trimester 2 saat jaringan otak dan mata si Kecil berkembang dengan sangat cepat.',
      3: 'Sangat bermanfaat di Trimester 3 karena pertumbuhan otak dan sistem saraf bayi sedang mencapai puncaknya.',
    },
    why: 'DHA menjadi bahan penyusun penting bagi otak dan retina mata bayi, membantu perkembangan kognitif, penglihatan, dan menjaga kehamilan tetap cukup bulan.',
    howToTake: 'Minum bersama makan siang agar terasa lebih nyaman tanpa sendawa amis. Pilih sediaan minyak ikan murni atau berbasis alga.',
    cautions: [
      'Pilih ikan yang ramah bumil dan rendah merkuri seperti kembung, salmon, sarden, atau lele, dan hindari ikan hiu, todak, atau tuna besar.',
      'Jika Mama sedang mengonsumsi obat pengencer darah atau berencana menjalani tindakan operasi, konsultasikan dahulu dengan dokter ya.',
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
    focus: 'Mendukung perkembangan otak janin & hormon tiroid Mama',
    trimesters: [1, 2, 3],
    trimesterNotes: {
      1: 'Penting untuk hormon tiroid sejak awal; nyalakan pengingat ini bila Mama tidak memakai MMS atau prenatal yang sudah mengandung yodium.',
      2: 'Cukup lanjutkan masak dengan garam beryodium, dan aktifkan pengingat bila mendapat suplemen yodium terpisah.',
      3: 'Tetap jaga asupan garam beryodium dan ikan laut matang hingga masa menyusui nanti ya Ma.',
    },
    why: 'Membantu hormon tiroid Mama bekerja seimbang untuk mendukung perkembangan otak dan sistem saraf si Kecil.',
    howToTake: 'Minum pagi hari setelah sarapan. Memakai garam beryodium untuk masakan harian sudah menjadi langkah dasar yang sangat baik.',
    cautions: [
      'MMS dan sebagian besar vitamin prenatal sudah mengandung yodium 150 mcg, jadi cukup aktifkan jika memakai suplemen terpisah.',
      'Bila Mama memiliki riwayat kondisi tiroid, diskusikan dosis yang paling nyaman bersama dokter.',
    ],
    foods: 'Garam beryodium, ikan laut, telur, susu, udang',
  },
  {
    id: 'b6',
    name: 'Vitamin B6',
    dose: '10 sampai 25 mg, 3 sampai 4 kali sehari, atas anjuran dokter',
    defaultTime: '07:00',
    defaultEnabledByTrimester: { 1: false, 2: false, 3: false },
    kind: 'sesuai kebutuhan',
    focus: 'Pendamping lembut di TM 1 bila mual terasa mengganggu',
    trimesters: [1],
    trimesterNotes: {
      1: 'Bisa sangat membantu meringankan mual di Trimester 1 bila diresepkan oleh dokter atau bidan.',
      2: 'Umumnya tidak perlu lagi di Trimester 2 saat mual sudah mereda, kecuali atas arahan dokter.',
      3: 'Di Trimester 3 biasanya sudah tidak diperlukan sebagai suplemen terpisah.',
    },
    why: 'ACOG merekomendasikan Vitamin B6 sebagai pilihan awal yang lembut untuk membantu meredakan mual kehamilan, beriringan dengan makan porsi kecil dan minuman jahe hangat.',
    howToTake: 'Ikuti jadwal yang diberikan dokter atau bidan. Pengingat di sini bisa membantu menandai dosis pertama Mama.',
    cautions: [
      'Kalau mual masih ringan, Mama bisa mencoba makan sedikit tapi sering, seduhan jahe hangat, dan istirahat cukup terlebih dahulu.',
      'Batas atas aman umumnya 100 mg per hari untuk dewasa, jadi tetap ikuti takaran dari dokter ya Ma.',
    ],
    foods: 'Pisang, kentang, ayam, ikan, kacang-kacangan',
  },
];

export const SUPPLEMENT_SAFETY_NOTES = [
  'Vitamin A dalam bentuk retinol dosis tinggi (di atas 10.000 IU atau 3.000 mcg per hari) kurang aman bagi janin, jadi sebaiknya hindari suplemen vitamin A terpisah tanpa resep dokter.',
  'Aspirin dosis rendah hanya diberikan oleh dokter kandungan bagi Mama dengan kebutuhan pencegahan preeklamsia tertentu, sehingga tidak perlu dikonsumsi sendiri tanpa resep.',
  'Obat atau suplemen khusus dari dokter (seperti penguat kandungan atau pengencer darah) bisa Mama catat rapi lewat fitur pengingat khusus di bawah agar tidak terlewat.',
  'Untuk suplemen herbal atau jamu, yuk tanyakan dulu ke dokter atau bidan agar Mama merasa tenang dan yakin keamanannya.',
  'Membawa semua kemasan vitamin saat kontrol akan membantu dokter memastikan dosisnya sudah pas dan nyaman untuk Mama.',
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

export const STOCK_UNITS = ['tablet', 'kapsul', 'sachet', 'botol', 'sendok'];

export const STOCK_REMIND_PRESETS = [3, 5, 7, 10, 14];

export function normalizeStockEntry(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const count = Number(raw.count);
  if (!Number.isFinite(count) || count < 0) return null;
  const perDose = Math.max(0.5, Number(raw.perDose) || 1);
  const remindAtRaw = Number(raw.remindAt);
  const remindAt = Number.isFinite(remindAtRaw) && remindAtRaw >= 0 ? remindAtRaw : 5;
  const unit = STOCK_UNITS.includes(raw.unit) ? raw.unit : 'tablet';
  return {
    count: Math.round(count * 10) / 10,
    unit,
    perDose: Math.round(perDose * 10) / 10,
    remindAt: Math.round(remindAt * 10) / 10,
    updatedAt: raw.updatedAt || null,
  };
}

export function getStockStatus(rawStock, nowDate = new Date()) {
  const stock = normalizeStockEntry(rawStock);
  if (!stock) {
    return {
      isTracked: false,
      remaining: 0,
      unit: 'tablet',
      perDose: 1,
      remindAt: 5,
      daysLeft: 0,
      runOutDate: null,
      level: 'untracked',
      isLow: false,
    };
  }

  const daysLeft = stock.perDose > 0 ? Math.floor(stock.count / stock.perDose) : 0;
  let runOutDate = null;
  if (stock.count > 0 && daysLeft >= 0) {
    const d = new Date(nowDate);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + Math.max(0, daysLeft));
    runOutDate = d;
  }

  const level =
    stock.count <= 0 ? 'empty' : stock.count <= stock.remindAt ? 'low' : 'ok';

  return {
    isTracked: true,
    remaining: stock.count,
    unit: stock.unit,
    perDose: stock.perDose,
    remindAt: stock.remindAt,
    daysLeft,
    runOutDate,
    level,
    isLow: level === 'empty' || level === 'low',
    updatedAt: stock.updatedAt,
  };
}

/**
 * Merge static supplements and user custom reminders with saved settings into a flat, sorted list.
 * Default enabled state adapts automatically to the current trimester unless manually toggled.
 */
export function buildReminderList(settings, trimesterNumber = 1) {
  const enabledMap = settings?.enabled || {};
  const timeMap = settings?.times || {};
  const stockMap = settings?.stock || {};
  const brandMap = settings?.brands || {};
  const customList = Array.isArray(settings?.custom) ? settings.custom : [];
  const tm = [1, 2, 3].includes(trimesterNumber) ? trimesterNumber : 1;

  const builtIn = SUPPLEMENTS.map((def) => {
    const defaultForTrimester = Boolean(def.defaultEnabledByTrimester?.[tm]);
    const stock = getStockStatus(stockMap[def.id]);
    const brand = String(brandMap[def.id] || '').trim();
    return {
      id: def.id,
      name: def.name,
      brand,
      displayName: brand ? `${def.name} (${brand})` : def.name,
      dose: def.dose,
      time: timeMap[def.id] || def.defaultTime,
      enabled: enabledMap[def.id] ?? defaultForTrimester,
      isCustom: false,
      relevantNow: def.trimesters.includes(tm),
      recommendedNow: defaultForTrimester,
      trimesterNote: def.trimesterNotes?.[tm] || def.focus,
      stock,
      def,
    };
  });

  const custom = customList.map((c) => {
    const brand = String(brandMap[c.id] ?? c.brand ?? '').trim();
    return {
      id: c.id,
      name: c.name,
      brand,
      displayName: brand && brand.toLowerCase() !== String(c.name || '').toLowerCase()
        ? `${c.name} (${brand})`
        : c.name,
      dose: c.dose || '',
      time: timeMap[c.id] || c.time || '09:00',
      enabled: enabledMap[c.id] ?? true,
      isCustom: true,
      source: c.source || 'manual',
      relevantNow: true,
      recommendedNow: true,
      trimesterNote: c.source === 'scan' ? 'Ditambahkan dari Scan Komposisi' : '',
      stock: getStockStatus(stockMap[c.id]),
      def: null,
    };
  });

  return [...builtIn, ...custom].sort(
    (a, b) => (timeToMinutes(a.time) ?? 0) - (timeToMinutes(b.time) ?? 0),
  );
}

/**
 * Return supplements with tracked stock at or below their user-configured reminder threshold.
 */
export function getLowStockReminders(reminders) {
  return reminders
    .filter((r) => r.stock?.isTracked && r.stock.isLow)
    .sort((a, b) => {
      if (a.stock.level !== b.stock.level) {
        return a.stock.level === 'empty' ? -1 : 1;
      }
      return a.stock.remaining - b.stock.remaining;
    });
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
      message: `Jadwal Kalsium (${calcium.time}) berdekatan dengan ${iron.name} (${iron.time}). Agar zat besinya terserap maksimal untuk Mama dan si Kecil, yuk geser salah satunya minimal 2 jam ya.`,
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
      'TTD dan MMS sama-sama aktif hari ini. Agar tubuh tetap nyaman dan zat besinya pas, Mama cukup pilih salah satu saja ya.',
    );
  }
  return warnings;
}
