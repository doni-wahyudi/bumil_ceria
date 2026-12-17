/**
 * Islamic Companion & Pregnancy Journal Catalog Data
 * Trimester-adaptive daily targets with gentle, reassuring, positive tone.
 */

export const TRIMESTER_ISLAMIC_GUIDANCE = {
  1: {
    shortLabel: 'Istirahat & dengarkan murottal',
    note: 'Di Trimester 1 tubuh Mama sedang berjuang keras beradaptasi. Cukup berbaring tenang sambil menyetel murottal atau berdzikir pelan; istirahat Mama pun bernilai ibadah, jadi tidak perlu merasa bersalah bila belum kuat tilawah panjang.',
  },
  2: {
    shortLabel: 'Mulai tilawah & belajar bersama',
    note: 'Alhamdulillah, energi Mama biasanya mulai pulih di Trimester 2. Saat si Kecil mulai peka mendengar suara Mama dan Papa, yuk mulai tilawah ringan, membaca buku pengasuhan, dan berbagi cerita kebaikan.',
  },
  3: {
    shortLabel: 'Menenangkan hati & siap menyambut bayi',
    note: 'MasyaAllah, tinggal selangkah lagi bertemu si Kecil. Di Trimester 3 ini, yuk perbanyak dzikir penenang napas, doa kemudahan bersalin, dan bekal lembut untuk menyusui serta merawat buah hati.',
  },
};

export const ISLAMIC_DAILY_TARGETS = {
  1: [
    {
      id: 'tm1-murottal',
      title: 'Setel murottal lembut sambil berbaring (10-15 menit)',
      subtitle: 'Nikmati lantunan QS. Maryam atau Ar-Rahman sambil rebahan istirahat, tanpa perlu memaksa duduk tilawah panjang.',
      category: 'Murottal',
    },
    {
      id: 'tm1-dzikir',
      title: 'Dzikir ringan dalam hati atau lisan saat mual',
      subtitle: 'Ucapkan Subhanallah, Alhamdulillah, atau istighfar pelan dari tempat tidur agar hati dan dada terasa lebih lapang.',
      category: 'Dzikir',
    },
    {
      id: 'tm1-doa',
      title: 'Usap perut lembut & bisikkan doa untuk si Kecil',
      subtitle: 'Sampaikan doa terbaik untuk kesehatan rahim, tumbuh kembang buah hati, dan kekuatan bagi Mama hari ini.',
      category: 'Doa',
    },
    {
      id: 'tm1-podcast',
      title: 'Simak audio podcast lembut 5-10 menit',
      subtitle: 'Dengarkan lewat suara saja sambil memejamkan mata agar mata dan kepala Mama tetap rileks.',
      category: 'Podcast',
    },
    {
      id: 'tm1-baca',
      title: 'Satu kalimat syukur (baca ringan hanya bila fit)',
      subtitle: 'Apresiasi diri sendiri atas perjuangan hari ini; kalau sedang pusing atau lelah, tidur pun sudah sangat baik ya Ma.',
      category: 'Syukur',
    },
  ],
  2: [
    {
      id: 'tm2-tilawah',
      title: 'Mulai tilawah santai 1-2 halaman Al-Qur\'an',
      subtitle: 'Saat tenaga mulai pulih dan si Kecil mulai mendengar suara Mama, bacakan QS. Luqman, Maryam, atau Yusuf dengan lembut.',
      category: 'Tilawah',
    },
    {
      id: 'tm2-dzikir',
      title: 'Dzikir pagi-petang & shalawat Nabi',
      subtitle: 'Menghadirkan suasana batin yang teduh sekaligus mengenalkan lantunan indah pada buah hati.',
      category: 'Dzikir',
    },
    {
      id: 'tm2-baca',
      title: 'Baca buku pengasuhan Islami 10-15 menit',
      subtitle: 'Pelan-pelan menambah ilmu menjadi orang tua yang hangat dan penuh kasih saat energi sedang nyaman.',
      category: 'Bacaan',
    },
    {
      id: 'tm2-podcast',
      title: 'Dengar kajian / podcast parenting bersama Papa',
      subtitle: 'Momen manis menyamakan langkah dan saling menguatkan peran antara Mama dan Papa.',
      category: 'Podcast',
    },
    {
      id: 'tm2-sedekah',
      title: 'Sedekah subuh / berbagi kebaikan kecil',
      subtitle: 'Niatkan kebaikan hari ini sebagai doa kesehatan untuk Mama dan keberkahan tumbuh kembang si Kecil.',
      category: 'Amal',
    },
  ],
  3: [
    {
      id: 'tm3-murottal',
      title: 'Tilawah tenang & murottal teman latihan napas',
      subtitle: 'Iringi latihan napas dalam dengan bacaan tartil agar tubuh dan pikiran makin rileks menjelang persalinan.',
      category: 'Murottal',
    },
    {
      id: 'tm3-doanabi',
      title: 'Lantunkan doa Nabi Yunus & doa kemudahan bersalin',
      subtitle: 'Laa ilaaha illa Anta subhaanaka inni kuntu minazh-zhaalimiin sebagai penguat hati saat perut mengencang atau berdebar.',
      category: 'Doa',
    },
    {
      id: 'tm3-baca',
      title: 'Pelajari panduan menyusui, IMD & fiqih nifas/aqiqah',
      subtitle: 'Bekal hangat agar Mama lebih percaya diri menyambut hari-hari pertama bersama bayi.',
      category: 'Bacaan',
    },
    {
      id: 'tm3-podcast',
      title: 'Simak kajian kesiapan hati menyambut persalinan',
      subtitle: 'Menumbuhkan rasa tenang, yakin pada kekuatan tubuh sendiri, dan pasrah indah kepada Allah.',
      category: 'Podcast',
    },
    {
      id: 'tm3-keluarga',
      title: 'Doa hangat bersama Papa menjelang tidur',
      subtitle: 'Menguatkan ikatan cinta antara Papa, Mama, dan si Kecil yang sebentar lagi hadir di pelukan.',
      category: 'Amal',
    },
  ],
};

export const ISLAMIC_LIBRARY_ITEMS = [
  {
    id: 'lib-mur-rahman',
    type: 'murottal',
    trimester: '1-2',
    trimesters: [1, 2],
    title: 'Surah Ar-Rahman (Pengingat Nikmat & Kesejukan Jiwa)',
    creator: 'Qari Murottal Pilihan',
    benefit: 'Nyaman sekali diputar sambil berbaring istirahat di TM 1; iramanya yang lembut membantu hati rileks dan napas lebih teratur.',
    searchUrl: 'https://www.youtube.com/results?search_query=murottal+surah+ar+rahman+menenangkan',
  },
  {
    id: 'lib-mur-maryam',
    type: 'murottal',
    trimester: '1-3',
    trimesters: [1, 2, 3],
    title: 'Surah Maryam (Kisah Kekuatan & Keteguhan Bunda Maryam)',
    creator: 'Mishary Rashid Alafasy / Muzammil Hasballah',
    benefit: 'Menguatkan hati Mama dan menghadirkan keteduhan sejak awal kehamilan hingga hari pertemuan dengan buah hati.',
    searchUrl: 'https://www.youtube.com/results?search_query=murottal+surah+maryam+merdu+menenangkan',
  },
  {
    id: 'lib-mur-luqman',
    type: 'murottal',
    trimester: '2-3',
    trimesters: [2, 3],
    title: 'Surah Luqman (Nasihat Iman & Akhlak Orang Tua kepada Anak)',
    creator: 'Qari Murottal Pilihan',
    benefit: 'Indah mulai dibaca atau didengarkan di TM 2-3 sebagai doa kebijaksanaan dan kelembutan akhlak bagi si Kecil.',
    searchUrl: 'https://www.youtube.com/results?search_query=murottal+surah+luqman+merdu',
  },
  {
    id: 'lib-mur-yusuf',
    type: 'murottal',
    trimester: '2-3',
    trimesters: [2, 3],
    title: 'Surah Yusuf (Keteladanan Kesabaran & Keindahan Akhlak)',
    creator: 'Qari Murottal Pilihan',
    benefit: 'Bacaan favorit banyak ibu hamil mulai TM 2-3 sebagai doa keshalihan, kesabaran, dan keindahan budi pekerti anak.',
    searchUrl: 'https://www.youtube.com/results?search_query=murottal+surah+yusuf+merdu',
  },
  {
    id: 'lib-pod-suamiistri',
    type: 'podcast',
    trimester: '1',
    trimesters: [1],
    title: 'Menyiapkan Rahim & Hati Ibu di Awal Kehamilan',
    creator: 'Podcast Parenting Islami / Kajian Keluarga Sakinah',
    benefit: 'Audio ringan 10-15 menit untuk menemani istirahat TM 1 agar Mama merasa dipahami dan semakin dikuatkan.',
    searchUrl: 'https://www.youtube.com/results?search_query=podcast+parenting+islami+ibu+hamil',
  },
  {
    id: 'lib-pod-ayah',
    type: 'podcast',
    trimester: '2',
    trimesters: [2],
    title: 'Peran Suami Siaga Mendampingi Kehamilan & Tumbuh Kembang Janin',
    creator: 'Kajian Parenting Ayah & Ibu',
    benefit: 'Seru disimak santai berdua dengan Papa di akhir pekan TM 2 agar komunikasi dan dukungan makin terasa hangat.',
    searchUrl: 'https://www.youtube.com/results?search_query=kajian+parenting+peran+ayah+selama+kehamilan',
  },
  {
    id: 'lib-pod-lahir',
    type: 'podcast',
    trimester: '3',
    trimesters: [3],
    title: 'Menyambut Persalinan dengan Tenang, Tawakal & Doa',
    creator: 'Podcast Muslimah & Bidan Edukator',
    benefit: 'Menguatkan keyakinan diri Mama menjelang HPL dengan panduan tawakal dan amalan penenang hati di TM 3.',
    searchUrl: 'https://www.youtube.com/results?search_query=kajian+doa+menghadapi+persalinan+tenang',
  },
  {
    id: 'lib-book-prophetic',
    type: 'buku',
    trimester: '2',
    trimesters: [2],
    title: 'Prophetic Parenting: Cara Nabi Mendidik Anak',
    creator: 'Dr. Muhammad Nur Abdul Hafizh Suwaid',
    benefit: 'Bahasa hangat penuh kasih sayang Rasulullah dalam membersamai anak; pas dinikmati saat stamina pulih di TM 2.',
    searchUrl: 'https://www.google.com/search?q=buku+Prophetic+Parenting+Suwaid',
  },
  {
    id: 'lib-book-tarbiyatul',
    type: 'buku',
    trimester: '2-3',
    trimesters: [2, 3],
    title: 'Tarbiyatul Aulad fil Islam (Pendidikan Anak dalam Islam)',
    creator: 'Syekh Abdullah Nashih Ulwan',
    benefit: 'Bekal indah membangun akhlak, adab, dan keteladanan hangat di dalam keluarga.',
    searchUrl: 'https://www.google.com/search?q=buku+Tarbiyatul+Aulad+fil+Islam',
  },
  {
    id: 'lib-book-hypnobirthing',
    type: 'buku',
    trimester: '3',
    trimesters: [3],
    title: 'Persiapan Hamil & Melahirkan Penuh Dzikir serta Ketahanan Napas',
    creator: 'Panduan KIA & Parenting Muslim Indonesia',
    benefit: 'Memadukan latihan napas lembut, afirmasi positif, dan ketenangan dzikir menjelang persalinan di TM 3.',
    searchUrl: 'https://www.google.com/search?q=buku+persiapan+melahirkan+islami+ibu+hamil',
  },
  {
    id: 'lib-book-asi',
    type: 'buku',
    trimester: '3',
    trimesters: [3],
    title: 'Panduan Sukses Menyusui 2 Tahun & Merawat Bayi Baru Lahir',
    creator: 'Buku KIA & Edukasi Laktasi Islami',
    benefit: 'Membantu Mama lebih siap dan tenang menjalani hari-hari pertama menyusui, masa nifas, dan aqiqah.',
    searchUrl: 'https://www.google.com/search?q=panduan+menyusui+bayi+baru+lahir+islami',
  },
];

export const PREGNANCY_DUAS = [
  {
    id: 'dua-dzurriyah',
    trimesters: [1, 2, 3],
    roles: ['mama', 'papa'],
    stageLabel: 'Ayat Pilihan Ibu & Ayah',
    title: 'Doa Memohon Keturunan Baik (QS. Ali Imran: 38)',
    arabic: 'رَبِّ هَبْ لِي مِنْ لَدُنْكَ ذُرِّيَّةً طَيِّبَةً إِنَّكَ سَمِيعُ الدُّعَاءِ',
    latin: 'Rabbi hab lii min ladunka dzurriyyatan thayyibatan innaka samii\'ud-du\'aa.',
    translation: 'Ya Tuhanku, berilah aku dari sisi-Mu seorang anak yang baik. Sesungguhnya Engkau Maha Pendengar doa.',
  },
  {
    id: 'dua-perlindungan',
    trimesters: [1, 2, 3],
    roles: ['mama'],
    stageLabel: 'Doa Perlindungan Ibu & Janin',
    title: 'Doa Perlindungan Ibu & Janin (HR. Bukhari)',
    arabic: 'أُعِيذُكَ بِكَلِمَاتِ اللَّهِ التَّامَّةِ مِنْ كُلِّ شَيْطَانٍ وَهَامَّةٍ وَمِنْ كُلِّ عَيْنٍ لَامَّةٍ',
    latin: 'U\'iidzuka bi kalimaatillaahit-taammati min kulli syaithaanin wa haammatin wa min kulli \'ainin laammah.',
    translation: 'Aku memohon perlindungan untukmu dengan kalimat-kalimat Allah yang sempurna dari segala gangguan dan dari setiap pandangan yang memudaratkan.',
  },
  {
    id: 'dua-qurrata-ayun',
    trimesters: [1, 2, 3],
    roles: ['papa', 'mama'],
    stageLabel: 'Ayat Pilihan Ayah & Keluarga',
    title: 'Doa Penyejuk Mata & Pemimpin Bertakwa (QS. Al-Furqan: 74)',
    arabic: 'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا',
    latin: 'Rabbanaa hab lanaa min azwaajinaa wa dzurriyyaatinaa qurrata a\'yunin waj\'alnaa lil-muttaqiina imaamaa.',
    translation: 'Ya Tuhan kami, anugerahkanlah kepada kami pasangan kami dan keturunan kami sebagai penyenang hati, dan jadikanlah kami pemimpin bagi orang-orang yang bertakwa.',
  },
  {
    id: 'dua-ibrahim',
    trimesters: [1, 2, 3],
    roles: ['papa'],
    stageLabel: 'Doa Ayah Penjaga Iman Keluarga',
    title: 'Doa Ketaatan Ibadah & Keluarga (QS. Ibrahim: 40)',
    arabic: 'رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِنْ ذُرِّيَّتِي رَبَّنَا وَتَقَبَّلْ دُعَاءِ',
    latin: 'Rabbij\'alnii muqiimash-shalaati wa min dzurriyyatii rabbanaa wa taqabbal du\'aa.',
    translation: 'Ya Tuhanku, jadikanlah aku dan anak cucuku orang-orang yang tetap melaksanakan shalat, ya Tuhan kami, perkenankanlah doaku.',
  },
  {
    id: 'dua-ahqaf-ayah',
    trimesters: [1, 2, 3],
    roles: ['papa'],
    stageLabel: 'Ayat Syukur & Kebaikan Keturunan',
    title: 'Doa Syukur & Kebaikan Anak Cucu (QS. Al-Ahqaf: 15)',
    arabic: 'رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ الَّتِي أَنْعَمْتَ عَلَيَّ وَعَلَىٰ وَالِدَيَّ وَأَصْلِحْ لِي فِي ذُرِّيَّتِي',
    latin: 'Rabbi awzi\'nii an asykura ni\'matakal-latii an\'amta \'alayya wa \'alaa waalidayya wa ashlih lii fii dzurriyyatii.',
    translation: 'Ya Tuhanku, berilah aku petunjuk agar mensyukuri nikmat-Mu yang Engkau karuniakan kepadaku dan kepada kedua orang tuaku, serta berilah kebaikan kepadaku dan kepada keturunanku.',
  },
  {
    id: 'dua-yunus',
    trimesters: [2, 3],
    roles: ['mama'],
    stageLabel: 'Doa Penenang Hati Ibu',
    title: 'Doa Kelapangan & Kemudahan Bersalin (QS. Al-Anbiya: 87)',
    arabic: 'لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ',
    latin: 'Laa ilaaha illaa anta subhaanaka innii kuntu minazh-zhaalimiin.',
    translation: 'Tidak ada Tuhan selain Engkau, Maha Suci Engkau. Sungguh, aku termasuk orang-orang yang zalim.',
  },
  {
    id: 'dua-kemudahan',
    trimesters: [1, 2, 3],
    roles: ['mama', 'papa'],
    stageLabel: 'Doa Kemudahan Urusan & Persalinan',
    title: 'Doa Dimudahkan Segala Urusan (HR. Ibnu Hibban)',
    arabic: 'اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا',
    latin: 'Allaahumma laa sahla illaa maa ja\'altahu sahlan wa anta taj\'alul-hazna idzaa syi\'ta sahlaa.',
    translation: 'Ya Allah, tidak ada kemudahan kecuali yang Engkau jadikan mudah, dan Engkau menjadikan kesulitan menjadi mudah jika Engkau kehendaki.',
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

export function getDuasForRole(role = 'mama', trimesterNumber = 1) {
  const targetRole = role === 'papa' ? 'papa' : 'mama';
  const tm = [1, 2, 3].includes(trimesterNumber) ? trimesterNumber : 1;
  const filtered = PREGNANCY_DUAS.filter((d) => !d.roles || d.roles.includes(targetRole));
  return filtered.sort((a, b) => {
    const aPrimaryRole = a.roles?.[0] === targetRole ? 0 : 1;
    const bPrimaryRole = b.roles?.[0] === targetRole ? 0 : 1;
    if (aPrimaryRole !== bPrimaryRole) return aPrimaryRole - bPrimaryRole;
    const aTm = a.trimesters?.includes(tm) ? 0 : 1;
    const bTm = b.trimesters?.includes(tm) ? 0 : 1;
    return aTm - bTm;
  });
}

export const JOURNAL_MOODS = [
  { id: 'bahagia', label: 'Bahagia', emoji: '😊' },
  { id: 'tenang', label: 'Tenang', emoji: '🌿' },
  { id: 'haru', label: 'Terharu', emoji: '🥹' },
  { id: 'lelah', label: 'Butuh Istirahat', emoji: '😴' },
  { id: 'mual', label: 'Mual / Kurang Fit', emoji: '🍵' },
];
