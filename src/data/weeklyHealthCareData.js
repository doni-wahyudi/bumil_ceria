/**
 * Weekly Maternal Health Optimization & 3-Tier Symptom Relief Guide (Weeks 1-40)
 * Priority Order per Symptom:
 *   1. Aktivitas & Gaya Hidup (activityFirst)
 *   2. Obat Herbal & Alami Aman Bumil (herbalNatural)
 *   3. Suplemen / Obat Aman & Batas Waspada (supplementOrMed + whenToSeeDoctor)
 */

const COMPLAINT_BANK = {
  headache: {
    id: 'headache',
    label: 'Sakit Kepala / Pusing',
    activityFirst: [
      'Jangan begadang; prioritaskan tidur 7-9 jam per malam dan rebahan sejenak di ruang tenang.',
      'Mandi pagi dengan air hangat atau kompres hangat pada pangkal leher belakang dan dahi.',
      'Istirahatkan mata dari layar HP/laptop setiap 20 menit serta pastikan tubuh terhidrasi 8-10 gelas air.',
    ],
    herbalNatural: [
      'Minum seduhan rebusan jahe hangat tipis atau teh chamomile/peppermint ringan tanpa gula berlebih.',
      'Konsumsi 2-3 butir kurma atau camilan kacang almond agar gula darah tidak turun mendadak.',
    ],
    supplementOrMed:
      'Pastikan Vitamin D dan Tablet Tambah Darah/Zat Besi rutin dikonsumsi sesuai anjuran. Jika nyeri belum membaik, Parasetamol tunggal umumnya menjadi pilihan teraman dengan dosis bidan/dokter; hindari Ibuprofen, Aspirin, atau obat sakit kepala warung campuran.',
    whenToSeeDoctor:
      'Segera ke dokter bila sakit kepala sangat hebat, berdenyut tidak membaik setelah istirahat, disertai pandangan kabur, nyeri ulu hati, atau tekanan darah tinggi (>= 140/90 mmHg).',
  },
  nausea: {
    id: 'nausea',
    label: 'Mual & Muntah (Morning Sickness)',
    activityFirst: [
      'Jangan membiarkan perut kosong terlalu lama: makan porsi kecil setiap 2-3 jam dan siapkan biskuit tawar sebelum bangkit dari kasur.',
      'Mandi pagi untuk menyegarkan tubuh dan hirup udara pagi yang sejuk selama 10 menit sebelum memulai aktivitas.',
      'Hindari langsung berbaring minimal 30-45 menit setelah makan dan jauhi ruangan dengan bau menyengat.',
    ],
    herbalNatural: [
      'Minum air rebusan jahe segar hangat sedikit demi sedikit (atau wedang jahe sereh tipis dengan madu murni).',
      'Cicipi irisan lemon/jeruk nipis segar dalam air hangat atau seduhan daun mint untuk menekan rasa enek.',
    ],
    supplementOrMed:
      'Suplemen Vitamin B6 (Piridoksin) dan Vitamin D sesuai resep dokter membantu meredakan mual. Jika muntah terjadi > 3-4 kali sehari, konsultasikan anti-mual aman resep dokter kandungan.',
    whenToSeeDoctor:
      'Segera periksa bila tidak ada makanan/minuman yang masuk selama 24 jam, urine sangat pekat/sedikit, atau berat badan turun drastis.',
  },
  fatigue: {
    id: 'fatigue',
    label: 'Mudah Lelah & Mengantuk',
    activityFirst: [
      'Atur jam tidur konsisten sebelum pukul 22.00 (hindari begadang) dan ambil tidur siang singkat 20-30 menit bila perlu.',
      'Mandi pagi dan berjemur lembut pukul 07.00-09.00 selama 10-15 menit untuk membantu sintesis Vitamin D alami.',
      'Jalan kaki santai 10-15 menit di sekitar rumah untuk membantu sirkulasi darah dan menjaga stamina.',
    ],
    herbalNatural: [
      'Minum air kelapa murni atau jus jeruk/jambu biji segar untuk elektrolit dan Vitamin C alami.',
      'Tambahkan 3 butir kurma atau madu 1 sendok makan pada sarapan sebagai energi cepat yang ramah lambung.',
    ],
    supplementOrMed:
      'Lanjutkan Asam Folat, Vitamin D, dan Tablet Tambah Darah (TTD) dengan air putih atau sumber Vitamin C (hindari bersamaan dengan teh/kopi).',
    whenToSeeDoctor:
      'Konsultasikan ke dokter atau periksa Hb bila rasa lelah disertai pucat, napas pendek saat berjalan santai, atau jantung berdebar hebat.',
  },
  heartburn: {
    id: 'heartburn',
    label: 'Maag, Kembung & Asam Lambung',
    activityFirst: [
      'Kunyah makanan perlahan dalam porsi kecil (5-6 kali sehari), hindari makan besar menjelang tidur malam.',
      'Topang kepala dan dada bagian atas lebih tinggi dengan bantal tambahan saat berbaring atau tidur miring ke kiri.',
      'Lakukan jalan santai 10 menit setelah makan malam dan kenakan pakaian longgar di area perut.',
    ],
    herbalNatural: [
      'Minum air rebusan jahe tipis hangat atau air hangat dicampur 1 sendok madu murni 30 menit sebelum makan.',
      'Konsumsi pisang matang, pepaya, atau 3-5 butir almond panggang untuk menenangkan asam lambung.',
    ],
    supplementOrMed:
      'Konsumsi antasida berbahan kalsium karbonat/magnesium yang aman untuk kehamilan sesuai arahan dokter atau apoteker; hindari obat maag mengandung natrium bikarbonat berlebih.',
    whenToSeeDoctor:
      'Segera konsultasi bila nyeri ulu hati sangat tajam, terus berulang terutama pada trimester 2-3 (perlu cek tekanan darah untuk menyingkirkan preeklamsia), atau muntah kehitaman.',
  },
  constipation: {
    id: 'constipation',
    label: 'Sembelit & Perut Terasa Penuh',
    activityFirst: [
      'Biasakan berjalan kaki santai 15-20 menit setiap pagi setelah mandi pagi untuk merangsang gerak usus.',
      'Minum minimal 8-10 gelas air putih sehari, dimulai dengan 1-2 gelas air hangat begitu bangun tidur.',
      'Jangan menunda keinginan BAB dan gunakan bangku kecil penopang kaki agar posisi duduk di toilet lebih ergonomis.',
    ],
    herbalNatural: [
      'Makan pepaya matang, buah naga, pir dengan kulitnya, atau seduhan 1 sendok teh biji chia/selasih dalam air hangat.',
      'Konsumsi sayuran berdaun hijau dan kurma secara teratur sebagai sumber serat larut alami.',
    ],
    supplementOrMed:
      'Jika TTD membuat BAB keras, tetap minum TTD sambil menggandakan serat dan air putih, atau konsultasikan jenis TTD lembut lambung / pelunak feses (laktulosa) dengan dokter. Hindari pencahar kuat tanpa resep.',
    whenToSeeDoctor:
      'Hubungi dokter bila tidak BAB lebih dari 4-5 hari, nyeri perut bawah hebat, atau keluar darah segar bersama feses.',
  },
  fluCough: {
    id: 'fluCough',
    label: 'Flu, Hidung Tersumbat & Batuk Ringan',
    activityFirst: [
      'Istirahat total dan hindari begadang agar sistem imun bekerja optimal; hirup uap air hangat (steam) 10 menit sebelum tidur.',
      'Mandi pagi air hangat untuk mengencerkan lendir dan membantu melegakan saluran napas.',
      'Berkumur air garam hangat (1/2 sdt garam dalam segelas air hangat) 2-3 kali sehari bila tenggorokan gatal.',
    ],
    herbalNatural: [
      'Minum racikan air hangat dengan jahe geprek, perasan lemon/jeruk nipis, dan 1 sdm madu murni (tanpa campuran jamu kemasan).',
      'Perbanyak sup ayam hangat buatan rumah dengan bawang putih dan sayuran bening.',
    ],
    supplementOrMed:
      'Jaga asupan Vitamin D dan Vitamin C dari buah/suplemen sesuai dosis kehamilan, serta gunakan semprotan hidung saline (air garam steril). Hindari dekongestan oral seperti pseudoefedrin atau obat batuk warung tanpa persetujuan dokter.',
    whenToSeeDoctor:
      'Segera ke dokter bila demam >= 38 C, sesak napas, batuk berdahak kuning/hijau > 5 hari, atau nyeri dada.',
  },
  backPain: {
    id: 'backPain',
    label: 'Pegal Punggung, Pinggang & Panggul',
    activityFirst: [
      'Lakukan peregangan ringan (pose cat-cow atau pelvic tilt) selama 10 menit setiap pagi dan sore.',
      'Kompres hangat di area pinggang bawah 15 menit setelah mandi pagi air hangat, dan hindari berdiri/duduk membungkuk terlalu lama.',
      'Tidur menyamping ke kiri dengan bantal tipis di antara kedua lutut serta bantal penyangga perut.',
    ],
    herbalNatural: [
      'Seduh susu hangat atau minuman jahe hangat di sore hari sambil merendam kaki dalam air hangat.',
      'Konsumsi makanan kaya magnesium alami seperti bayam, alpukat, kacang almond, dan pisang.',
    ],
    supplementOrMed:
      'Pastikan asupan Vitamin D (untuk penyerapan kalsium tulang) dan Kalsium harian tercukupi. Gunakan koyo atau krim penghangat khusus otot hanya bila disetujui dokter; hindari obat antinyeri NSAID.',
    whenToSeeDoctor:
      'Periksa segera bila nyeri punggung menjalar dengan pola teratur dan mengeras di perut, disertai anyang-anyangan, demam, atau keluar bercak darah.',
  },
  legCramp: {
    id: 'legCramp',
    label: 'Kram Betis & Kaki Pegal Malam Hari',
    activityFirst: [
      'Lakukan peregangan betis dan putar pergelangan kaki perlahan selama 3 menit sebelum naik ke kasur, hindari berdiri satu sisi terlalu lama.',
      'Mandi atau rendam telapak kaki hingga betis dengan air hangat saat menjelang tidur untuk melancarkan aliran darah.',
      'Posisikan kaki sedikit lebih tinggi dengan tumpukan bantal tipis saat bersantai di sofa.',
    ],
    herbalNatural: [
      'Makan 1 buah pisang matang dan segenggam kacang almond atau air kelapa di sore hari untuk mencukupi kalium dan magnesium alami.',
      'Minum air putih hangat secara merata sepanjang hari agar otot tidak mengalami dehidrasi ringan.',
    ],
    supplementOrMed:
      'Diskusikan kebutuhan suplemen Kalsium, Magnesium, serta Vitamin D saat jadwal kontrol bila kram sering membangunkan tidur.',
    whenToSeeDoctor:
      'Segera periksa ke dokter bila hanya satu betis membengkak hebat, terasa panas, kemerahan, dan nyeri tajam saat disentuh.',
  },
  insomnia: {
    id: 'insomnia',
    label: 'Susah Tidur & Gelisah Malam Hari',
    activityFirst: [
      'Hentikan kebiasaan begadang dengan rutinitas konsisten: matikan layar gawai 45 menit sebelum tidur dan redupkan lampu kamar.',
      'Berjemur pagi 10-15 menit setelah mandi pagi untuk menyetel ulang ritme sirkadian tubuh dan memicu melatonin alami di malam hari.',
      'Dengarkan murottal tenang atau gunakan teknik napas dalam 4-7-8 dalam posisi miring kiri dengan guling/bantal kehamilan.',
    ],
    herbalNatural: [
      'Minum segelas susu hangat atau teh chamomile lemah hangat 1 jam sebelum tidur (batasi volume air tepat sebelum tidur agar tidak sering terbangun ke toilet).',
      'Tambahkan 2 butir kurma atau potongan pisang sebagai pemicu triptofan alami yang membantu tidur lebih nyenyak.',
    ],
    supplementOrMed:
      'Periksa kecukupan Vitamin D, Zat Besi (kurang besi bisa memicu kaki gelisah), dan Magnesium sesuai resep dokter. Jangan pernah minum obat tidur atau suplemen melatonin tanpa resep Sp.OG.',
    whenToSeeDoctor:
      'Konsultasikan ke dokter bila sulit tidur disertai kecemasan berat berkepanjangan, detak jantung cepat saat istirahat, atau ngorok berat.',
  },
  swelling: {
    id: 'swelling',
    label: 'Kaki Bengkak Ringan (Edema Fisiologis)',
    activityFirst: [
      'Sangga kaki di atas bantal selama 20 menit setiap sore sepulang beraktivitas dan hindari menyilangkan kaki saat duduk.',
      'Jalan kaki santai pagi hari serta latihan pompa engkel (gerakkan jari kaki naik-turun) agar cairan kembali mengalir ke atas.',
      'Gunakan alas kaki yang longgar dan tidur miring ke kiri agar pembuluh balik besar tidak tertekan rahim.',
    ],
    herbalNatural: [
      'Perbanyak minum air putih justru membantu tubuh mengeluarkan retensi cairan berlebih; tambahkan timun atau air rebusan kacang hijau tanpa santan pekat.',
      'Kurangi makanan tinggi garam/MSG (kerupuk asin, mi instan) dan pilih bumbu rempah alami seperti kunyit, bawang putih, dan jahe.',
    ],
    supplementOrMed:
      'Tetap konsumsi Vitamin prenatal, Kalsium, dan Vitamin D sesuai jadwal dokter. Dilarang mengonsumsi obat peluruh kencing (diuretik) atau jamu penurun bengkak tanpa resep.',
    whenToSeeDoctor:
      'WAJIB periksa segera bila bengkak muncul tiba-tiba pada wajah, kelopak mata, atau jari tangan, atau disertai sakit kepala hebat dan tensi tinggi (>= 140/90 mmHg).',
  },
};

const WEEKLY_FOCUS_TITLES = [
  'Persiapan Siklus & Asam Folat Optimal',
  'Membangun Stamina & Kualitas Sel Rahim',
  'Adaptasi Awal Implantasi & Hidrasi Bersih',
  'Menjaga Ketenangan & Pola Tidur Teratur',
  'Mengelola Lelah Awal & Dukungan Nutrisi Mikro',
  'Strategi Cerdas Meredakan Mual Pagi',
  'Hidrasi Bertahap & Pencernaan Nyaman',
  'Stabilitas Gula Darah & Istirahat Berkualitas',
  'Memelihara Energi Harian di Puncak Trimester 1',
  'Kesehatan Mulut, Imun Tubuh & Vitamin D',
  'Transisi Nyaman Menuju Akhir Trimester 1',
  'Penguatan Pencernaan & Persiapan USG TM1',
  'Menyambut Trimester 2 dengan Kebiasaan Pagi Sehat',
  'Membangun Aktivitas Ringan & Postur Ergonomis',
  'Nutrisi Zat Besi, Protein & Cahaya Pagi',
  'Peregangan Ringan & Mencegah Pegal Pinggang',
  'Menjaga Sirkulasi Darah & Hidrasi Optimal',
  'Keselarasan Gerak Janin & Kebugaran Punggung',
  'Merawat Kulit, Pencernaan & Kulit Kepala Nyaman',
  'Evaluasi Tengah Kehamilan & Keseimbangan Energi',
  'Optimasi Kalsium, Vitamin D & Tidur Berkualitas',
  'Latihan Napas Tenang & Pencegahan Kram Betis',
  'Menjaga Kadar Gula Sehat & Aktivitas Harian',
  'Kewaspadaan Dini Edema & Pola Kerja Seimbang',
  'Penguatan Otot Panggul & Pencernaan Lancar',
  'Pola Makan Seimbang Menuju Trimester 3',
  'Evaluasi Kesiapan Fisik Akhir Trimester 2',
  'Memulai Kebiasaan Memantau Gerak & Stamina',
  'Mengatasi Sesak Ringan & Refluks Lambung',
  'Menjaga Kualitas Tidur Miring Kiri yang Nyaman',
  'Mengurangi Pegal Panggul dengan Gerak Terukur',
  'Pemantauan Kaki Bengkak & Hidrasi Terjadwal',
  'Kebugaran Otot Dasar Panggul & Ketahanan Napas',
  'Optimasi Zat Besi & Hemoglobin Menjelang Persalinan',
  'Manajemen Energi, Kurma & Relaksasi Punggung',
  'Latihan Posisi Optimal Janin & Ketenangan Batin',
  'Persiapan Stamina Cukup Bulan (Early Term)',
  'Mobilitas Lembut, Senam Ringan & Pola Istirahat',
  'Menjaga Kekuatan Fisik & Sinyal Awal Persalinan',
  'Relaksasi Total & Kesiapan Penuh Menjemput Si Kecil',
];

function getComplaintsForWeek(week) {
  if (week <= 4) {
    return [COMPLAINT_BANK.fatigue, COMPLAINT_BANK.headache, COMPLAINT_BANK.fluCough];
  }
  if (week <= 10) {
    return [COMPLAINT_BANK.nausea, COMPLAINT_BANK.headache, COMPLAINT_BANK.fatigue];
  }
  if (week <= 13) {
    return [COMPLAINT_BANK.nausea, COMPLAINT_BANK.heartburn, COMPLAINT_BANK.constipation];
  }
  if (week <= 19) {
    return [COMPLAINT_BANK.headache, COMPLAINT_BANK.backPain, COMPLAINT_BANK.constipation];
  }
  if (week <= 27) {
    return [COMPLAINT_BANK.backPain, COMPLAINT_BANK.legCramp, COMPLAINT_BANK.fluCough];
  }
  if (week <= 33) {
    return [COMPLAINT_BANK.backPain, COMPLAINT_BANK.heartburn, COMPLAINT_BANK.insomnia];
  }
  return [COMPLAINT_BANK.swelling, COMPLAINT_BANK.insomnia, COMPLAINT_BANK.legCramp];
}

function getBoostersForWeek(week) {
  if (week <= 13) {
    return [
      'Jangan begadang: tidur lebih awal sebelum 22.00 untuk mengurangi rasa lelah dan mual esok pagi.',
      'Mandi pagi dan berjemur cahaya matahari lembut 10-15 menit (07.00-08.30) guna membantu aktivasi Vitamin D.',
      'Makan porsi kecil bernutrisi setiap 2-3 jam dengan camilan jahe/kurma agar gula darah tetap stabil.',
    ];
  }
  if (week <= 27) {
    return [
      'Jalan santai 15-20 menit di pagi hari setelah mandi agar sirkulasi plasenta lancar dan energi terjaga.',
      'Pastikan Vitamin D, Tablet Tambah Darah (TTD), dan sumber kalsium tidak terlewat di jam rutin harian.',
      'Latihan peregangan bahu-punggung 10 menit dan tidur miring kiri dengan bantal penyangga lutut.',
    ];
  }
  return [
    'Jalan pagi santai 15-20 menit serta latihan posisi duduk tegak/gym ball untuk membantu janin masuk panggul.',
    'Hindari begadang dan jaga kebersihan pola napas santai sebelum tidur agar tekanan darah tetap stabil.',
    'Minum air putih bertahap (target 8-10 gelas), kurma, serta sup/rebusan alami hangat untuk stamina persalinan.',
  ];
}

function getSummaryForWeek(week) {
  if (week <= 13) {
    return 'Fokus utama Trimester 1 adalah melindungi pembentukan organ awal janin melalui istirahat cukup, hidrasi, dan solusi alami ringan yang ramah lambung.';
  }
  if (week <= 27) {
    return 'Pada Trimester 2 energi mulai kembali: maksimalkan kebugaran dengan aktivitas ringan teratur, Vitamin D pagi, serta pencegahan pegal dan kram.';
  }
  return 'Pada Trimester 3 tubuh bekerja ekstra menopang tumbuh kembang pesat janin: jaga posisi tidur miring kiri, kelola asam lambung & bengkak secara alami, serta siapkan stamina persalinan.';
}

export function getWeeklyHealthGuide(week) {
  const wk = Math.max(1, Math.min(40, Math.round(Number(week) || 1)));
  const trimester = wk <= 13 ? 1 : wk <= 27 ? 2 : 3;
  return {
    week: wk,
    trimester,
    focusTitle: WEEKLY_FOCUS_TITLES[wk - 1] || `Optimalisasi Kesehatan Minggu ${wk}`,
    maximizeHealthSummary: getSummaryForWeek(wk),
    dailyBoosters: getBoostersForWeek(wk),
    complaints: getComplaintsForWeek(wk),
  };
}
