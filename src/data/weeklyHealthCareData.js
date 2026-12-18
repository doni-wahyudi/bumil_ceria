/**
 * Weekly Maternal Health Optimization & 3-Tier Symptom Relief Guide (Weeks 1-40)
 * Priority Order per Symptom:
 *   1. Aktivitas & Gaya Hidup (activityFirst)
 *   2. Bahan & Herbal Alami Aman Bumil (herbalNatural)
 *   3. Suplemen / Obat Aman & Kapan Perlu Periksa (supplementOrMed + whenToSeeDoctor)
 * Written with warm, gentle, empowering Indonesian copy.
 */

const COMPLAINT_BANK = {
  headache: {
    id: 'headache',
    label: 'Sakit Kepala / Pusing',
    visualGuide: {
      image: 'illustrations/tip-deep-breath.jpg',
      gif: 'illustrations/tip-deep-breath.gif',
      title: 'Duduk Rileks & Napas 4-7-8',
      alt: 'Ilustrasi Mama duduk bersila santai memejamkan mata untuk latihan pernapasan tenang',
      cue: 'Duduk nyaman dengan bahu rileks, tarik napas pelan 4 detik lalu hembuskan perlahan sambil menjauhkan layar HP.',
    },
    activityFirst: [
      'Yuk beri tubuh waktu tidur lebih awal (7-9 jam per malam) dan rebahan sejenak di ruangan yang teduh dan tenang.',
      'Mandi pagi dengan air hangat atau tempelkan kompres hangat lembut di pangkal leher belakang dan dahi.',
      'Istirahatkan mata dari layar HP/laptop setiap 20 menit serta nikmati 8-10 gelas air putih secara bertahap.',
    ],
    herbalNatural: [
      'Seduh air rebusan jahe hangat tipis atau teh chamomile/peppermint ringan tanpa gula berlebih.',
      'Cicipi 2-3 butir kurma atau segenggam kacang almond agar energi dan gula darah Mama tetap stabil.',
    ],
    supplementOrMed:
      'Tetap lanjutkan Vitamin D dan Tablet Tambah Darah sesuai jadwal ya Ma. Bila pusing belum mereda, Parasetamol tunggal umumnya menjadi pilihan teraman dengan arahan bidan/dokter; sebaiknya hindari Ibuprofen, Aspirin, atau obat sakit kepala campuran tanpa resep.',
    whenToSeeDoctor:
      'Agar Mama tenang dan terlindungi, yuk segera periksa ke dokter bila pusing terasa sangat berat, tidak membaik setelah istirahat, disertai pandangan kabur, nyeri ulu hati, atau tekanan darah tinggi (>= 140/90 mmHg).',
  },
  nausea: {
    id: 'nausea',
    label: 'Mual & Muntah (Morning Sickness)',
    visualGuide: {
      image: 'illustrations/tip-small-meal.jpeg',
      title: 'Teguk Hangat & Camilan Porsi Kecil',
      alt: 'Ilustrasi Mama minum teh jahe hangat dengan biskuit tawar dan irisan pisang porsi kecil',
      cue: 'Minum jahe hangat atau air sedikit demi sedikit, makan camilan kering porsi kecil setiap 2-3 jam, dan hindari langsung berbaring.',
    },
    activityFirst: [
      'Usahakan perut tidak kosong terlalu lama ya Ma: makan porsi kecil setiap 2-3 jam dan siapkan biskuit tawar di dekat kasur sebelum bangun.',
      'Mandi pagi hangat dan hirup udara pagi yang segar selama 10 menit untuk membantu tubuh terasa lebih ringan.',
      'Beri jeda santai 30-45 menit sebelum berbaring setelah makan, serta jauhi dulu aroma masakan yang terasa menyengat.',
    ],
    herbalNatural: [
      'Sesap pelan air rebusan jahe segar hangat (atau wedang jahe sereh tipis dengan sedikit madu murni).',
      'Cicipi irisan lemon/jeruk nipis segar dalam air hangat atau seduhan daun mint untuk menyegarkan mulut.',
    ],
    supplementOrMed:
      'Vitamin B6 (Piridoksin) dan Vitamin D sesuai arahan dokter bisa membantu meredakan mual. Jika muntah terjadi > 3-4 kali sehari, jangan sungkan meminta bantuan anti-mual yang aman ke dokter ya Ma.',
    whenToSeeDoctor:
      'Bila makanan atau minuman sama sekali sulit masuk selama 24 jam, urine tampak sangat sedikit/pekat, atau Mama merasa sangat lemas, yuk segera periksa ke klinik atau dokter agar mendapat bantuan cairan.',
  },
  fatigue: {
    id: 'fatigue',
    label: 'Mudah Lelah & Mengantuk',
    visualGuide: {
      image: 'illustrations/tip-deep-breath.jpg',
      gif: 'illustrations/tip-deep-breath.gif',
      title: 'Jeda Istirahat & Napas Tenang',
      alt: 'Ilustrasi Mama duduk santai menenangkan napas di atas bantal',
      cue: 'Ambil jeda istirahat 15-20 menit, tarik napas dalam untuk mengisi ulang energi, dan lanjutkan hidrasi cukup.',
    },
    activityFirst: [
      'Tubuh Mama sedang bekerja luar biasa merawat si Kecil, jadi wajar sekali bila cepat mengantuk. Tidur lebih awal sebelum 22.00 dan ambil tidur siang singkat 20-30 menit tanpa rasa bersalah ya Ma.',
      'Mandi pagi dan berjemur lembut pukul 07.00-09.00 selama 10-15 menit untuk membantu menyegarkan tubuh dan mengaktifkan Vitamin D alami.',
      'Jika badan sedang enak, jalan santai 10-15 menit di sekitar rumah membantu aliran darah dan suasana hati lebih cerah.',
    ],
    herbalNatural: [
      'Nikmati segelas air kelapa murni atau jus jeruk/jambu biji segar sebagai elektrolit dan Vitamin C alami.',
      'Tambahkan 3 butir kurma atau 1 sendok makan madu pada sarapan untuk dorongan energi lembut yang ramah lambung.',
    ],
    supplementOrMed:
      'Lanjutkan Asam Folat, Vitamin D, dan Tablet Tambah Darah (TTD) dengan air putih atau jus jeruk, dan beri jarak dari teh atau kopi ya Ma.',
    whenToSeeDoctor:
      'Yuk konsultasikan ke dokter atau cek Hb bila lelah disertai wajah pucat, napas mudah terengah saat jalan santai, atau jantung terasa berdebar kencang.',
  },
  heartburn: {
    id: 'heartburn',
    label: 'Maag, Kembung & Asam Lambung',
    visualGuide: {
      image: 'illustrations/tip-side-sleep.jpg',
      title: 'Posisi Miring Kiri & Bantal Penyangga',
      alt: 'Ilustrasi Mama berbaring miring ke kiri memeluk guling dengan bantal di antara lutut',
      cue: 'Berbaring miring ke kiri dengan kepala sedikit lebih tinggi agar asam lambung tidak mudah naik ke kerongkongan.',
    },
    activityFirst: [
      'Nikmati makanan perlahan dalam porsi kecil (5-6 kali sehari) dan hindari makan berat terlalu dekat dengan jam tidur malam.',
      'Ganjal kepala dan dada sedikit lebih tinggi dengan bantal tambahan saat berbaring, atau pilih posisi miring ke kiri yang lebih lega.',
      'Jalan santai 10 menit setelah makan malam dan kenakan baju longgar yang nyaman di area perut.',
    ],
    herbalNatural: [
      'Minum seduhan jahe tipis hangat atau air hangat dengan 1 sendok madu murni sekitar 30 menit sebelum makan.',
      'Cicipi pisang matang, pepaya, atau 3-5 butir almond panggang untuk membantu menenangkan asam lambung.',
    ],
    supplementOrMed:
      'Bila masih terasa perih, antasida berbahan kalsium karbonat/magnesium yang aman untuk ibu hamil bisa dipertimbangkan sesuai arahan dokter atau apoteker; hindari obat maag tinggi natrium bikarbonat.',
    whenToSeeDoctor:
      'Yuk periksakan ke dokter bila nyeri ulu hati terasa sangat tajam dan berulang di trimester 2-3 (agar tekanan darah bisa ikut dicek dengan tenang), atau bila muncul muntah berwarna gelap.',
  },
  constipation: {
    id: 'constipation',
    label: 'Sembelit & Perut Terasa Penuh',
    visualGuide: {
      image: 'illustrations/hero-mama.jpg',
      title: 'Hidrasi Cukup & Gerak Ringan',
      alt: 'Ilustrasi Mama memegang segelas air putih dengan senyum tenang',
      cue: 'Awali pagi dengan 1-2 gelas air hangat, lanjutkan jalan santai 15 menit, dan penuhi 8-10 gelas air sepanjang hari.',
    },
    activityFirst: [
      'Mulai pagi dengan 1-2 gelas air hangat lalu jalan santai 15-20 menit agar gerak pencernaan lebih lancar.',
      'Penuhi 8-10 gelas air putih secara bertahap sepanjang hari agar tubuh tetap segar terhidrasi.',
      'Dengarkan sinyal tubuh untuk ke toilet dan pakai bangku kecil penopang kaki supaya posisi duduk lebih nyaman dan lega.',
    ],
    herbalNatural: [
      'Nikmati pepaya matang, buah naga, pir, atau seduhan 1 sendok teh biji chia/selasih dalam air hangat.',
      'Sertakan sayuran hijau dan kurma secara rutin sebagai asupan serat lembut alami.',
    ],
    supplementOrMed:
      'Jika TTD membuat BAB agak keras, Mama tetap bisa melanjutkannya sambil menambah air dan serat, atau ngobrol dengan dokter untuk memilih TTD yang lebih ramah lambung / pelunak feses aman (laktulosa). Sebaiknya hindari pencahar kuat tanpa resep ya.',
    whenToSeeDoctor:
      'Hubungi dokter bila belum BAB lebih dari 4-5 hari, perut bawah terasa sangat nyeri, atau keluar darah segar saat BAB.',
  },
  fluCough: {
    id: 'fluCough',
    label: 'Flu, Hidung Tersumbat & Batuk Ringan',
    visualGuide: {
      image: 'illustrations/tip-deep-breath.jpg',
      gif: 'illustrations/tip-deep-breath.gif',
      title: 'Duduk Tegak & Napas Lega',
      alt: 'Ilustrasi Mama duduk tegak santai berlatih pernapasan dalam',
      cue: 'Duduk rileks dan hirup uap air hangat pelan-pelan untuk membantu melegakan jalan napas sebelum tidur.',
    },
    activityFirst: [
      'Izinkan tubuh beristirahat penuh agar daya tahan cepat pulih, dan hirup uap air hangat (steam) 10 menit sebelum tidur untuk melegakan hidung.',
      'Mandi pagi dengan air hangat membantu mengencerkan lendir dan membuat pernapasan terasa lebih plong.',
      'Kumur lembut air garam hangat (1/2 sdt garam dalam segelas air hangat) 2-3 kali sehari bila tenggorokan terasa gatal.',
    ],
    herbalNatural: [
      'Nikmati racikan hangat jahe geprek, perasan lemon/jeruk nipis, dan 1 sdm madu murni buatan sendiri.',
      'Hangatkan badan dengan semangkuk sup ayam rumahan berisi bawang putih dan sayuran bening.',
    ],
    supplementOrMed:
      'Jaga Vitamin D dan Vitamin C sesuai dosis kehamilan, serta semprotan hidung saline (air garam steril) yang aman. Sebaiknya konsultasikan dulu ke dokter sebelum memakai dekongestan oral atau obat batuk bebas ya Ma.',
    whenToSeeDoctor:
      'Yuk segera periksa ke dokter bila demam >= 38 C, napas terasa sesak, batuk berdahak kuning/hijau lebih dari 5 hari, atau dada terasa nyeri.',
  },
  backPain: {
    id: 'backPain',
    label: 'Pegal Punggung, Pinggang & Panggul',
    visualGuide: {
      image: 'illustrations/tip-cat-cow.jpg',
      gif: 'illustrations/tip-cat-cow.gif',
      title: 'Pose Cat-Cow (Peregangan Punggung)',
      alt: 'Ilustrasi Mama melakukan pose peregangan Cat-Cow di atas matras dengan tangan sejajar bahu dan lutut sejajar pinggul',
      cue: 'Posisi merangkak di matras (tangan sejajar bahu, lutut sejajar pinggul). Tarik napas lembut, lalu hembuskan sambil melengkungkan punggung perlahan 5-8 kali.',
    },
    activityFirst: [
      'Lakukan peregangan lembut (pose cat-cow atau pelvic tilt) selama 10 menit di pagi dan sore hari untuk melemaskan otot pinggang.',
      'Kompres hangat area pinggang 15 menit setelah mandi pagi air hangat, dan hindari berdiri atau duduk membungkuk terlalu lama.',
      'Tidur miring ke kiri dengan bantal lembut di antara lutut serta penyangga perut agar tulang belakang lebih rileks.',
    ],
    herbalNatural: [
      'Nikmati segelas susu hangat atau minuman jahe hangat di sore hari sambil merendam kaki dengan air hangat.',
      'Sertakan makanan kaya magnesium alami seperti bayam, alpukat, kacang almond, dan pisang.',
    ],
    supplementOrMed:
      'Pastikan Vitamin D dan Kalsium harian tercukupi dengan baik. Untuk koyo atau krim penghangat otot, tanyakan dokter dulu mana yang aman, dan sebaiknya hindari antinyeri NSAID.',
    whenToSeeDoctor:
      'Yuk segera konsultasikan ke dokter bila nyeri pinggang terasa datang teratur disertai perut mengeras, anyang-anyangan, demam, atau bercak darah.',
  },
  legCramp: {
    id: 'legCramp',
    label: 'Kram Betis & Kaki Pegal Malam Hari',
    visualGuide: {
      image: 'illustrations/tip-leg-elevate.jpeg',
      title: 'Sangga Kaki di Atas Bantal',
      alt: 'Ilustrasi Mama bersandar santai di sofa dengan kedua kaki ditinggikan di atas dua bantal',
      cue: 'Sangga kedua kaki di atas tumpukan bantal lebih tinggi dari posisi pinggul selama 15-20 menit agar aliran darah kaki kembali lancar.',
    },
    activityFirst: [
      'Regangkan betis dan putar pergelangan kaki pelan-pelan selama 3 menit sebelum tidur, serta hindari berdiri bertumpu di satu sisi terlalu lama.',
      'Rendam kaki hingga betis dengan air hangat di malam hari agar peredaran darah lancar dan otot terasa lebih santai.',
      'Sangga kaki sedikit lebih tinggi dengan bantal tipis saat bersantai di sofa.',
    ],
    herbalNatural: [
      'Nikmati 1 buah pisang matang, segenggam almond, atau air kelapa segar di sore hari untuk membantu asupan kalium dan magnesium.',
      'Minum air putih hangat secara merata sepanjang hari agar otot kaki tetap nyaman terhidrasi.',
    ],
    supplementOrMed:
      'Saat kontrol nanti, Mama bisa mendiskusikan kebutuhan Kalsium, Magnesium, dan Vitamin D bila kram cukup sering membangunkan tidur.',
    whenToSeeDoctor:
      'Yuk periksakan ke dokter bila hanya satu sisi betis yang bengkak mencolok, terasa hangat, kemerahan, dan nyeri tajam saat disentuh.',
  },
  insomnia: {
    id: 'insomnia',
    label: 'Susah Tidur & Gelisah Malam Hari',
    visualGuide: {
      image: 'illustrations/tip-side-sleep.jpg',
      title: 'Tidur Miring Kiri + Peluk Guling',
      alt: 'Ilustrasi Mama tidur miring kiri nyaman dengan bantal lutut dan guling',
      cue: 'Tidur miring ke kiri sambil memeluk guling dan menaruh bantal di antara lutut membantu tubuh rileks dan napas lebih lega.',
    },
    activityFirst: [
      'Bangun ritual malam yang tenang: jauhkan layar gawai 45 menit sebelum tidur dan redupkan lampu kamar agar kantuk datang lebih alami.',
      'Berjemur pagi 10-15 menit setelah mandi pagi membantu ritme tidur alami tubuh bekerja lebih baik di malam hari.',
      'Putar murottal lembut atau praktikkan Napas 4-7-8 sambil berbaring miring kiri dipeluk guling yang nyaman.',
    ],
    herbalNatural: [
      'Minum segelas susu hangat atau teh chamomile tipis 1 jam sebelum tidur (tidak terlalu banyak tepat menjelang tidur agar Mama tidak bolak-balik ke toilet).',
      'Cicipi 2 butir kurma atau potongan pisang sebagai camilan malam lembut yang membantu tidur lebih lelap.',
    ],
    supplementOrMed:
      'Cek kecukupan Vitamin D, Zat Besi (kekurangan zat besi kadang membuat kaki terasa gelisah), dan Magnesium bersama dokter. Sebaiknya hindari obat tidur atau suplemen melatonin tanpa resep ya Ma.',
    whenToSeeDoctor:
      'Bicarakan dengan dokter bila sulit tidur berlangsung terus-menerus disertai rasa cemas berat, jantung berdebar saat istirahat, atau mendengkur keras.',
  },
  swelling: {
    id: 'swelling',
    label: 'Kaki Bengkak Ringan (Edema Fisiologis)',
    visualGuide: {
      image: 'illustrations/tip-leg-elevate.jpeg',
      title: 'Sangga Kaki Nyaman & Istirahat',
      alt: 'Ilustrasi Mama bersandar santai dengan kaki disangga dua bantal empuk',
      cue: 'Sangga kaki di atas dua bantal selama 15-20 menit di sore hari; saat tidur malam pilih posisi miring ke kiri.',
    },
    activityFirst: [
      'Sangga kaki di atas bantal sekitar 20 menit di sore hari sambil bersantai, dan hindari menyilangkan kaki saat duduk.',
      'Jalan pagi santai dan gerakkan ujung kaki naik-turun perlahan agar aliran cairan kembali naik dengan lancar.',
      'Pilih alas kaki yang empuk dan longgar, serta tidur miring ke kiri agar aliran darah dari kaki tidak tertekan.',
    ],
    herbalNatural: [
      'Tetap cukupi minum air putih ya Ma, karena hidrasi yang baik justru membantu tubuh melepas kelebihan cairan; timun segar atau air rebusan kacang hijau hangat juga menyegarkan.',
      'Kurangi sedikit camilan tinggi garam/MSG dan nikmati cita rasa rempah alami seperti bawang putih, kunyit, dan jahe.',
    ],
    supplementOrMed:
      'Tetap lanjutkan suplemen prenatal, Kalsium, dan Vitamin D sesuai jadwal. Sebaiknya hindari obat peluruh kencing atau jamu penurun bengkak tanpa arahan dokter.',
    whenToSeeDoctor:
      'Untuk menjaga keamanan Mama dan si Kecil, yuk segera periksa bila bengkak muncul mendadak di wajah, kelopak mata, atau jari tangan, terutama jika disertai sakit kepala hebat atau tensi tinggi (>= 140/90 mmHg).',
  },
};

const WEEKLY_FOCUS_TITLES = [
  'Menyiapkan Siklus & Asam Folat Sejak Dini',
  'Membangun Stamina & Ketenangan Tubuh Mama',
  'Menyambut Awal Kehamilan dengan Hidrasi & Istirahat',
  'Menjaga Ketenangan Hati & Tidur Berkualitas',
  'Memberi Ruang Istirahat & Nutrisi Mikro Lembut',
  'Cara Lembut Bersahabat dengan Mual Pagi',
  'Hidrasi Bertahap & Pencernaan yang Nyaman',
  'Menjaga Energi Stabil & Istirahat Penuh Kasih',
  'Merawat Stamina Harian di Puncak Trimester 1',
  'Menjaga Imun Tubuh, Kesehatan Mulut & Vitamin D',
  'Transisi Nyaman Menuju Akhir Trimester 1',
  'Pencernaan Lega & Menyambut USG Trimester 1',
  'Menyambut Trimester 2 dengan Semangat Pagi Baru',
  'Mulai Gerak Ringan & Postur Tubuh Nyaman',
  'Memperkaya Zat Besi, Protein & Hangat Cahaya Pagi',
  'Peregangan Lembut untuk Pinggang yang Rileks',
  'Menjaga Aliran Darah Lancar & Hidrasi Optimal',
  'Menikmati Momen Gerak Awal & Kebugaran Punggung',
  'Merawat Kenyamanan Kulit & Pencernaan Harian',
  'Merayakan Paruh Perjalanan dengan Energi Seimbang',
  'Menguatkan Kalsium, Vitamin D & Tidur Nyenyak',
  'Latihan Napas Tenang & Menjaga Betis Bebas Kram',
  'Menjaga Gula Darah Sehat & Ritme Harian Nyaman',
  'Menjaga Keseimbangan Aktivitas & Istirahat Sore',
  'Melatih Otot Panggul & Pencernaan Tetap Lancar',
  'Pola Makan Seimbang Menuju Trimester 3',
  'Apresiasi Diri di Akhir Trimester 2',
  'Mulai Rutin Menyapa Gerak Si Kecil & Jaga Stamina',
  'Makan Porsi Nyaman agar Lambung Tetap Lega',
  'Menikmati Tidur Miring Kiri yang Lebih Nyenyak',
  'Gerak Lembut untuk Mengurangi Pegal Panggul',
  'Merawat Kaki Nyaman & Hidrasi Teratur',
  'Melatih Otot Panggul & Ketahanan Napas Tenang',
  'Menabung Zat Besi & Energi Menjelang Persalinan',
  'Energi Lembut Kurma & Relaksasi Punggung',
  'Membantu Posisi Optimal Janin & Ketenangan Batin',
  'Stamina Sehat di Usia Cukup Bulan (Early Term)',
  'Gerak Lembut, Senam Ringan & Istirahat Cukup',
  'Menjaga Ketenangan & Mengenali Sinyal Si Kecil',
  'Relaksasi Penuh & Siap Memeluk Buah Hati',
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
      'Izinkan diri tidur lebih awal sebelum 22.00 agar rasa lelah dan mual esok pagi terasa jauh lebih ringan.',
      'Mandi pagi hangat lalu berjemur santai 10-15 menit (07.00-08.30) membantu menyegarkan mood dan Vitamin D alami.',
      'Cicipi makanan porsi kecil setiap 2-3 jam dengan camilan jahe atau kurma agar energi Mama tetap terjaga.',
    ];
  }
  if (week <= 27) {
    return [
      'Jalan pagi santai 15-20 menit membantu aliran oksigen ke plasenta makin lancar dan tubuh terasa bugar.',
      'Tetap santai dan teratur menikmati Vitamin D, TTD, dan kalsium di jam rutin harian ya Ma.',
      'Luangkan 10 menit peregangan bahu-punggung dan tidur miring kiri dengan bantal penyangga lutut yang empuk.',
    ];
  }
  return [
    'Jalan pagi santai 15-20 menit serta duduk tegak atau goyang lembut di gym ball membantu si Kecil mencari posisi terbaiknya.',
    'Jaga jam istirahat malam dan latihan napas tenang sebelum tidur agar tekanan darah dan hati Mama tetap damai.',
    'Minum air putih bertahap (8-10 gelas), nikmati kurma, serta sup hangat sebagai tabungan tenaga menyambut persalinan.',
  ];
}

function getSummaryForWeek(week) {
  if (week <= 13) {
    return 'Mama sedang melakukan hal yang luar biasa! Fokus Trimester 1 cukup istirahat yang cukup, hidrasi perlahan, dan perawatan alami yang ramah di lambung.';
  }
  if (week <= 27) {
    return 'Senang sekali energi mulai pulih di Trimester 2! Yuk nikmati gerak ringan teratur, hangatnya sinar pagi, dan perawatan lembut agar tubuh tetap bugar.';
  }
  return 'Hebat sekali Mama sudah sampai di Trimester 3! Yuk manjakan tubuh dengan tidur miring kiri yang nyaman, pola makan lega di lambung, dan latihan napas tenang.';
}

export function getWeeklyHealthGuide(week) {
  const wk = Math.max(1, Math.min(40, Math.round(Number(week) || 1)));
  const trimester = wk <= 13 ? 1 : wk <= 27 ? 2 : 3;
  return {
    week: wk,
    trimester,
    focusTitle: WEEKLY_FOCUS_TITLES[wk - 1] || `Merawat Kesehatan Minggu ${wk}`,
    maximizeHealthSummary: getSummaryForWeek(wk),
    dailyBoosters: getBoostersForWeek(wk),
    complaints: getComplaintsForWeek(wk),
  };
}
