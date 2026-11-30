/**
 * Islamic Companion & Pregnancy Journal Catalog Data
 * Trimester-adaptive daily targets (bedrest/murottal-first in TM1, tilawah & parenting in TM2,
 * mental readiness & delivery duas in TM3), curated books, podcasts, murottal, duas, and moods.
 */

export const TRIMESTER_ISLAMIC_GUIDANCE = {
  1: {
    shortLabel: 'Mode istirahat & murottal',
    note: 'Di Trimester 1 tubuh butuh banyak istirahat dan sering mual. Cukup setel murottal atau dzikir singkat sambil rebahan; tidak perlu memaksakan tilawah panjang dulu.',
  },
  2: {
    shortLabel: 'Mulai tilawah & parenting',
    note: 'Saat energi mulai pulih di Trimester 2 dan pendengaran janin mulai berkembang, Anda bisa mulai tilawah rutin, membaca buku pengasuhan, dan menyimak kajian bersama Papa.',
  },
  3: {
    shortLabel: 'Ketenangan & siap bersalin',
    note: 'Di Trimester 3 fokuskan ibadah pada ketenangan napas, doa kemudahan persalinan, serta persiapan ilmu menyusui, fiqih nifas, dan aqiqah.',
  },
};

export const ISLAMIC_DAILY_TARGETS = {
  1: [
    {
      id: 'tm1-murottal',
      title: 'Setel murottal tenang sambil berbaring (10-15 menit)',
      subtitle: 'Cukup mendengarkan sambil bedrest tanpa memaksa duduk tilawah panjang (QS. Maryam / Ar-Rahman).',
      category: 'Murottal',
    },
    {
      id: 'tm1-dzikir',
      title: 'Dzikir pendek dalam hati atau lisan saat mual',
      subtitle: 'Subhanallah, Alhamdulillah, Allahu Akbar, atau istighfar lembut dari tempat tidur untuk menenangkan dada.',
      category: 'Dzikir',
    },
    {
      id: 'tm1-doa',
      title: 'Usap perut lembut & doa perlindungan janin',
      subtitle: 'Mohon kekuatan rahim, kesehatan embrio, dan kesabaran melewati adaptasi hormon awal.',
      category: 'Doa',
    },
    {
      id: 'tm1-podcast',
      title: 'Putar audio podcast parenting singkat 5-10 menit',
      subtitle: 'Simak lewat audio saja sambil memejamkan mata agar tidak memicu pusing atau mual.',
      category: 'Podcast',
    },
    {
      id: 'tm1-baca',
      title: 'Satu kalimat syukur (baca ringan hanya bila fit)',
      subtitle: 'Opsional saat sedang tidak pusing; jika lelah atau mual berat, utamakan istirahat penuh.',
      category: 'Syukur',
    },
  ],
  2: [
    {
      id: 'tm2-tilawah',
      title: 'Mulai tilawah Al-Qur\'an rutin 1-2 halaman',
      subtitle: 'Energi mulai pulih dan janin mulai peka suara: baca QS. Luqman, Maryam, dan Yusuf dengan suara lembut.',
      category: 'Tilawah',
    },
    {
      id: 'tm2-dzikir',
      title: 'Dzikir pagi-petang & shalawat Nabi',
      subtitle: 'Menjaga suasana batin tetap teduh saat perut mulai membesar dan gerakan awal terasa.',
      category: 'Dzikir',
    },
    {
      id: 'tm2-baca',
      title: 'Baca buku pengasuhan Islami 10-15 menit',
      subtitle: 'Memperdalam ilmu pendidikan anak dan persiapan peran orang tua saat stamina lebih stabil.',
      category: 'Bacaan',
    },
    {
      id: 'tm2-podcast',
      title: 'Dengar kajian / podcast parenting bersama Papa',
      subtitle: 'Samakan visi pengasuhan dan pembagian peran antara Mama dan Papa.',
      category: 'Podcast',
    },
    {
      id: 'tm2-sedekah',
      title: 'Sedekah subuh / amal kebaikan harian',
      subtitle: 'Niatkan sedekah kecil untuk keberkahan kesehatan ibu dan pertumbuhan sempurna janin.',
      category: 'Amal',
    },
  ],
  3: [
    {
      id: 'tm3-murottal',
      title: 'Tilawah rutin & murottal pengiring latihan napas',
      subtitle: 'Biasakan mendengar bacaan tartil untuk melatih ketenangan napas menuju persalinan.',
      category: 'Murottal',
    },
    {
      id: 'tm3-doanabi',
      title: 'Amalkan doa Nabi Yunus & doa kemudahan bersalin',
      subtitle: 'Laa ilaaha illa Anta subhaanaka inni kuntu minazh-zhaalimiin saat kontraksi atau cemas.',
      category: 'Doa',
    },
    {
      id: 'tm3-baca',
      title: 'Baca panduan menyusui, IMD & fiqih nifas/aqiqah',
      subtitle: 'Bekal praktis perawatan bayi baru lahir dan hak anak di hari ke-7.',
      category: 'Bacaan',
    },
    {
      id: 'tm3-podcast',
      title: 'Simak kajian persiapan mental persalinan & nifas',
      subtitle: 'Menguatkan mental tawakal menghadapi proses melahirkan dan masa pemulihan.',
      category: 'Podcast',
    },
    {
      id: 'tm3-keluarga',
      title: 'Doa bersama suami menjelang tidur',
      subtitle: 'Membangun ikatan spiritual antara Papa, Mama, dan bayi sebelum hari H.',
      category: 'Amal',
    },
  ],
};

export const ISLAMIC_LIBRARY_ITEMS = [
  // Murottal Pilihan (Audio-first untuk TM1 bedrest & lanjut hingga TM3)
  {
    id: 'lib-mur-rahman',
    type: 'murottal',
    trimester: '1-2',
    trimesters: [1, 2],
    title: 'Surah Ar-Rahman (Pengingat Nikmat & Kesejukan Jiwa)',
    creator: 'Qari Murottal Pilihan',
    benefit: 'Sangat nyaman diputar sambil bedrest di TM 1; ritme ayat yang berulang membantu meredakan mual dan menstabilkan napas.',
    searchUrl: 'https://www.youtube.com/results?search_query=murottal+surah+ar+rahman+menenangkan',
  },
  {
    id: 'lib-mur-maryam',
    type: 'murottal',
    trimester: '1-3',
    trimesters: [1, 2, 3],
    title: 'Surah Maryam (Kisah Kekuatan & Keteguhan Bunda Maryam)',
    creator: 'Mishary Rashid Alafasy / Muzammil Hasballah',
    benefit: 'Menghadirkan ketenangan psikologis sejak awal kehamilan hingga menjelang persalinan.',
    searchUrl: 'https://www.youtube.com/results?search_query=murottal+surah+maryam+merdu+menenangkan',
  },
  {
    id: 'lib-mur-luqman',
    type: 'murottal',
    trimester: '2-3',
    trimesters: [2, 3],
    title: 'Surah Luqman (Nasihat Iman & Akhlak Orang Tua kepada Anak)',
    creator: 'Qari Murottal Pilihan',
    benefit: 'Cocok mulai TM 2 untuk dibaca/didengarkan saat janin mulai mendengar suara orang tuanya.',
    searchUrl: 'https://www.youtube.com/results?search_query=murottal+surah+luqman+merdu',
  },
  {
    id: 'lib-mur-yusuf',
    type: 'murottal',
    trimester: '2-3',
    trimesters: [2, 3],
    title: 'Surah Yusuf (Keteladanan Kesabaran & Keindahan Akhlak)',
    creator: 'Qari Murottal Pilihan',
    benefit: 'Bacaan populer mulai TM 2-3 sebagai ikhtiar doa keshalihan dan keindahan akhlak anak.',
    searchUrl: 'https://www.youtube.com/results?search_query=murottal+surah+yusuf+merdu',
  },

  // Podcast Parenting
  {
    id: 'lib-pod-suamiistri',
    type: 'podcast',
    trimester: '1',
    trimesters: [1],
    title: 'Menyiapkan Rahim & Hati Ibu di Awal Kehamilan',
    creator: 'Podcast Parenting Islami / Kajian Keluarga Sakinah',
    benefit: 'Durasi audio ringan 10-15 menit untuk menguatkan kesabaran melewati mual dan bedrest TM 1.',
    searchUrl: 'https://www.youtube.com/results?search_query=podcast+parenting+islami+ibu+hamil',
  },
  {
    id: 'lib-pod-ayah',
    type: 'podcast',
    trimester: '2',
    trimesters: [2],
    title: 'Peran Suami Siaga Mendampingi Kehamilan & Tumbuh Kembang Janin',
    creator: 'Kajian Parenting Ayah & Ibu',
    benefit: 'Cocok disimak berdua dengan Papa saat akhir pekan di TM 2 agar komunikasi makin hangat.',
    searchUrl: 'https://www.youtube.com/results?search_query=kajian+parenting+peran+ayah+selama+kehamilan',
  },
  {
    id: 'lib-pod-lahir',
    type: 'podcast',
    trimester: '3',
    trimesters: [3],
    title: 'Menghadapi Persalinan Tanpa Panik dengan Tawakal & Doa',
    creator: 'Podcast Muslimah & Bidan Edukator',
    benefit: 'Tips mengelola kecemasan menjelang HPL serta amalan menjelang hari persalinan di TM 3.',
    searchUrl: 'https://www.youtube.com/results?search_query=kajian+doa+menghadapi+persalinan+tenang',
  },

  // Buku Bacaan (Lebih nyaman mulai TM2-3 saat mual mereda)
  {
    id: 'lib-book-prophetic',
    type: 'buku',
    trimester: '2',
    trimesters: [2],
    title: 'Prophetic Parenting: Cara Nabi Mendidik Anak',
    creator: 'Dr. Muhammad Nur Abdul Hafizh Suwaid',
    benefit: 'Bahasa praktis dan hangat berisi teladan kasih sayang Rasulullah; nyaman dibaca saat energi pulih di TM 2.',
    searchUrl: 'https://www.google.com/search?q=buku+Prophetic+Parenting+Suwaid',
  },
  {
    id: 'lib-book-tarbiyatul',
    type: 'buku',
    trimester: '2-3',
    trimesters: [2, 3],
    title: 'Tarbiyatul Aulad fil Islam (Pendidikan Anak dalam Islam)',
    creator: 'Syekh Abdullah Nashih Ulwan',
    benefit: 'Fondasi menyeluruh membangun akhlak, adab, dan keteladanan untuk persiapan peran orang tua.',
    searchUrl: 'https://www.google.com/search?q=buku+Tarbiyatul+Aulad+fil+Islam',
  },
  {
    id: 'lib-book-hypnobirthing',
    type: 'buku',
    trimester: '3',
    trimesters: [3],
    title: 'Persiapan Hamil & Melahirkan Penuh Dzikir serta Ketahanan Napas',
    creator: 'Panduan KIA & Parenting Muslim Indonesia',
    benefit: 'Memadukan relaksasi pernapasan persalinan, afirmasi positif, dan kepasrahan kepada Allah di TM 3.',
    searchUrl: 'https://www.google.com/search?q=buku+persiapan+melahirkan+islami+ibu+hamil',
  },
  {
    id: 'lib-book-asi',
    type: 'buku',
    trimester: '3',
    trimesters: [3],
    title: 'Panduan Sukses Menyusui 2 Tahun & Merawat Bayi Baru Lahir',
    creator: 'Buku KIA & Edukasi Laktasi Islami',
    benefit: 'Menyiapkan teknik pelekatan menyusui hari pertama, fiqih nifas, dan tata cara aqiqah.',
    searchUrl: 'https://www.google.com/search?q=panduan+menyusui+bayi+baru+lahir+islami',
  },
];

export const PREGNANCY_DUAS = [
  {
    id: 'dua-dzurriyah',
    trimesters: [1, 2, 3],
    stageLabel: 'Utama Trimester 1 & Sepanjang Hamil',
    title: 'Doa Memohon Keturunan Baik (QS. Ali Imran: 38)',
    arabic: 'رَبِّ هَبْ لِي مِنْ لَدُنْكَ ذُرِّيَّةً طَيِّبَةً إِنَّكَ سَمِيعُ الدُّعَاءِ',
    latin: 'Rabbi hab lii min ladunka dzurriyyatan thayyibatan innaka samii\'ud-du\'aa.',
    translation: 'Ya Tuhanku, berilah aku dari sisi-Mu seorang anak yang baik. Sesungguhnya Engkau Maha Pendengar doa.',
  },
  {
    id: 'dua-perlindungan',
    trimesters: [1],
    stageLabel: 'Penguat & Perlindungan Trimester 1',
    title: 'Doa Perlindungan Ibu & Janin (HR. Bukhari)',
    arabic: 'أُعِيذُكَ بِكَلِمَاتِ اللَّهِ التَّامَّةِ مِنْ كُلِّ شَيْطَانٍ وَهَامَّةٍ وَمِنْ كُلِّ عَيْنٍ لَامَّةٍ',
    latin: 'U\'iidzuka bi kalimaatillaahit-taammati min kulli syaithaanin wa haammatin wa min kulli \'ainin laammah.',
    translation: 'Aku memohon perlindungan untukmu dengan kalimat-kalimat Allah yang sempurna dari segala gangguan dan dari setiap pandangan yang memudaratkan.',
  },
  {
    id: 'dua-qurrata-ayun',
    trimesters: [2, 3],
    stageLabel: 'Fokus Trimester 2 & Keluarga',
    title: 'Doa Penyejuk Mata & Pemimpin Orang Bertakwa (QS. Al-Furqan: 74)',
    arabic: 'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا',
    latin: 'Rabbanaa hab lanaa min azwaajinaa wa dzurriyyaatinaa qurrata a\'yunin waj\'alnaa lil-muttaqiina imaamaa.',
    translation: 'Ya Tuhan kami, anugerahkanlah kepada kami pasangan kami dan keturunan kami sebagai penyenang hati, dan jadikanlah kami pemimpin bagi orang-orang yang bertakwa.',
  },
  {
    id: 'dua-ibrahim',
    trimesters: [2],
    stageLabel: 'Fokus Trimester 2 (Pendidikan Iman)',
    title: 'Doa Ketaatan Ibadah & Keluarga (QS. Ibrahim: 40)',
    arabic: 'رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِنْ ذُرِّيَّتِي رَبَّنَا وَتَقَبَّلْ دُعَاءِ',
    latin: 'Rabbij\'alnii muqiimash-shalaati wa min dzurriyyatii rabbanaa wa taqabbal du\'aa.',
    translation: 'Ya Tuhanku, jadikanlah aku dan anak cucuku orang-orang yang tetap melaksanakan shalat, ya Tuhan kami, perkenankanlah doaku.',
  },
  {
    id: 'dua-yunus',
    trimesters: [3],
    stageLabel: 'Utama Trimester 3 & Saat Kontraksi',
    title: 'Doa Kelapangan & Kemudahan Bersalin (Doa Nabi Yunus)',
    arabic: 'لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ',
    latin: 'Laa ilaaha illaa anta subhaanaka innii kuntu minazh-zhaalimiin.',
    translation: 'Tidak ada Tuhan selain Engkau, Maha Suci Engkau. Sungguh, aku termasuk orang-orang yang zalim.',
  },
  {
    id: 'dua-kemudahan',
    trimesters: [3],
    stageLabel: 'Persiapan Persalinan Trimester 3',
    title: 'Doa Dimudahkan Urusan Persalinan (HR. Ibnu Hibban)',
    arabic: 'اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا',
    latin: 'Allaahumma laa sahla illaa maa ja\'altahu sahlan wa anta taj\'alul-hazna idzaa syi\'ta sahlaa.',
    translation: 'Ya Allah, tidak ada kemudahan kecuali yang Engkau jadikan mudah, dan Engkau menjadikan kesedihan atau kesulitan menjadi mudah jika Engkau kehendaki.',
  },
];

export function isLibraryForTrimester(item, trimesterNumber = 1) {
  if (Array.isArray(item.trimesters)) {
    return item.trimesters.includes(trimesterNumber);
  }
  return true;
}

export function getDuasForTrimester(trimesterNumber = 1) {
  const tm = [1, 2, 3].includes(trimesterNumber) ? trimesterNumber : 1;
  return [...PREGNANCY_DUAS].sort((a, b) => {
    const aPrimary = a.trimesters?.[0] === tm ? 0 : a.trimesters?.includes(tm) ? 1 : 2;
    const bPrimary = b.trimesters?.[0] === tm ? 0 : b.trimesters?.includes(tm) ? 1 : 2;
    return aPrimary - bPrimary;
  });
}

export const JOURNAL_MOODS = [
  { id: 'bahagia', label: 'Bahagia', emoji: '😊' },
  { id: 'tenang', label: 'Tenang', emoji: '🌿' },
  { id: 'haru', label: 'Terharu', emoji: '🥹' },
  { id: 'lelah', label: 'Lelah', emoji: '😴' },
  { id: 'mual', label: 'Mual / Kurang Fit', emoji: '🍵' },
];
