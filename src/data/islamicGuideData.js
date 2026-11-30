/**
 * Islamic Companion & Pregnancy Journal Catalog Data
 * Trimester-adaptive daily targets (gentle in TM1 during nausea, growing in TM2/TM3),
 * curated reading books, parenting podcasts, murottal, prayers, and journal moods.
 */

export const ISLAMIC_DAILY_TARGETS = {
  1: [
    {
      id: 'tm1-murottal',
      title: 'Dengar murottal tenang 10-15 menit',
      subtitle: 'Boleh sambil berbaring istirahat saat tubuh terasa mual/lelah (QS. Maryam / Ar-Rahman).',
      category: 'Murottal',
    },
    {
      id: 'tm1-dzikir',
      title: 'Dzikir pagi/petang singkat & istighfar',
      subtitle: 'Cukup membaca Subhanallah, Alhamdulillah, Allahu Akbar atau Hasbunallah untuk ketenangan hati.',
      category: 'Dzikir',
    },
    {
      id: 'tm1-doa',
      title: 'Doa khusus untuk perlindungan janin',
      subtitle: 'Usap perut lembut sambil membaca doa kesehatan dan kelurusan akhlak bagi si kecil.',
      category: 'Doa',
    },
    {
      id: 'tm1-baca',
      title: 'Baca ringan 1-2 halaman buku bermanfaat',
      subtitle: 'Target ringan tanpa memaksa mata saat pusing atau mual awal.',
      category: 'Bacaan',
    },
    {
      id: 'tm1-podcast',
      title: 'Simak potongan podcast parenting 5-10 menit',
      subtitle: 'Materi ringan menumbuhkan rasa syukur menjalani awal kehamilan.',
      category: 'Podcast',
    },
  ],
  2: [
    {
      id: 'tm2-tilawah',
      title: 'Tilawah Al-Qur\'an minimal 1-2 halaman',
      subtitle: 'Periode energi pulih: perbanyak membaca QS. Luqman, Maryam, dan Yusuf dengan suara lembut.',
      category: 'Tilawah',
    },
    {
      id: 'tm2-dzikir',
      title: 'Dzikir pagi-petang & shalawat Nabi',
      subtitle: 'Menjaga suasana batin tetap teduh saat janin mulai peka mendengar suara Mama dan Papa.',
      category: 'Dzikir',
    },
    {
      id: 'tm2-baca',
      title: 'Baca buku pengasuhan Islami 10-15 menit',
      subtitle: 'Memperdalam ilmu pendidikan anak dan persiapan peran orang tua sebelum kelahiran.',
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
      title: 'Tilawah rutin & murottal ketenangan menjelang lahir',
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
  // Buku Bacaan
  {
    id: 'lib-book-tarbiyatul',
    type: 'buku',
    trimester: '1-3',
    title: 'Tarbiyatul Aulad fil Islam (Pendidikan Anak dalam Islam)',
    creator: 'Syekh Abdullah Nashih Ulwan',
    benefit: 'Fondasi menyeluruh membangun akhlak, adab, dan keteladanan sejak dari masa kehamilan.',
    searchUrl: 'https://www.google.com/search?q=buku+Tarbiyatul+Aulad+fil+Islam',
  },
  {
    id: 'lib-book-prophetic',
    type: 'buku',
    trimester: '1-2',
    title: 'Prophetic Parenting: Cara Nabi Mendidik Anak',
    creator: 'Dr. Muhammad Nur Abdul Hafizh Suwaid',
    benefit: 'Bahasa praktis dan hangat berisi teladan kasih sayang Rasulullah dalam menyertai tumbuh kembang anak.',
    searchUrl: 'https://www.google.com/search?q=buku+Prophetic+Parenting+Suwaid',
  },
  {
    id: 'lib-book-hypnobirthing',
    type: 'buku',
    trimester: '2-3',
    title: 'Persiapan Hamil & Melahirkan Penuh Dzikir serta Ketahanan Napas',
    creator: 'Panduan KIA & Parenting Muslim Indonesia',
    benefit: 'Memadukan relaksasi pernapasan persalinan, afirmasi positif, dan kepasrahan kepada Allah.',
    searchUrl: 'https://www.google.com/search?q=buku+persiapan+melahirkan+islami+ibu+hamil',
  },
  {
    id: 'lib-book-asi',
    type: 'buku',
    trimester: '3',
    title: 'Panduan Sukses Menyusui 2 Tahun & Merawat Bayi Baru Lahir',
    creator: 'Buku KIA & Edukasi Laktasi Islami',
    benefit: 'Menyiapkan teknik pelekatan menyusui hari pertama, fiqih nifas, dan tata cara aqiqah.',
    searchUrl: 'https://www.google.com/search?q=panduan+menyusui+bayi+baru+lahir+islami',
  },

  // Podcast Parenting
  {
    id: 'lib-pod-suamiistri',
    type: 'podcast',
    trimester: '1-3',
    title: 'Menyiapkan Rahim & Hati Ibu di Awal Kehamilan',
    creator: 'Podcast Parenting Islami / Kajian Keluarga Sakinah',
    benefit: 'Durasi ringan 10-15 menit untuk menguatkan kesabaran menghadapi perubahan hormon TM1.',
    searchUrl: 'https://www.youtube.com/results?search_query=podcast+parenting+islami+ibu+hamil',
  },
  {
    id: 'lib-pod-ayah',
    type: 'podcast',
    trimester: '2',
    title: 'Peran Suami Siaga Mendampingi Kehamilan & Tumbuh Kembang Janin',
    creator: 'Kajian Parenting Ayah & Ibu',
    benefit: 'Cocok disimak berdua dengan Papa saat akhir pekan agar komunikasi selama hamil makin hangat.',
    searchUrl: 'https://www.youtube.com/results?search_query=kajian+parenting+peran+ayah+selama+kehamilan',
  },
  {
    id: 'lib-pod-lahir',
    type: 'podcast',
    trimester: '3',
    title: 'Menghadapi Persalinan Tanpa Panik dengan Tawakal & Doa',
    creator: 'Podcast Muslimah & Bidan Edukator',
    benefit: 'Tips mengelola kecemasan menjelang HPL serta amalan menjelang hari persalinan.',
    searchUrl: 'https://www.youtube.com/results?search_query=kajian+doa+menghadapi+persalinan+tenang',
  },

  // Murottal Pilihan
  {
    id: 'lib-mur-maryam',
    type: 'murottal',
    trimester: '1-3',
    title: 'Surah Maryam (Kisah Kekuatan & Keteguhan Bunda Maryam)',
    creator: 'Mishary Rashid Alafasy / Muzammil Hasballah',
    benefit: 'Menghadirkan ketenangan psikologis, rasa tawakal, serta stimulasi suara lembut bagi janin.',
    searchUrl: 'https://www.youtube.com/results?search_query=murottal+surah+maryam+merdu+menenangkan',
  },
  {
    id: 'lib-mur-luqman',
    type: 'murottal',
    trimester: '2-3',
    title: 'Surah Luqman (Nasihat Iman & Akhlak Orang Tua kepada Anak)',
    creator: 'Qari Murottal Pilihan',
    benefit: 'Mengingatkan prinsip parenting tauhid, syukur, dan kelembutan hati sejak janin dalam kandungan.',
    searchUrl: 'https://www.youtube.com/results?search_query=murottal+surah+luqman+merdu',
  },
  {
    id: 'lib-mur-rahman',
    type: 'murottal',
    trimester: '1-2',
    title: 'Surah Ar-Rahman (Pengingat Nikmat & Kesejukan Jiwa)',
    creator: 'Qari Murottal Pilihan',
    benefit: 'Ritme ayat yang berulang membantu menenangkan mual dan menstabilkan napas.',
    searchUrl: 'https://www.youtube.com/results?search_query=murottal+surah+ar+rahman+menenangkan',
  },
  {
    id: 'lib-mur-yusuf',
    type: 'murottal',
    trimester: '2-3',
    title: 'Surah Yusuf (Keteladanan Kesabaran & Keindahan Akhlak)',
    creator: 'Qari Murottal Pilihan',
    benefit: 'Bacaan populer ibu hamil di Indonesia sebagai ikhtiar doa keshalihan dan akhlak baik anak.',
    searchUrl: 'https://www.youtube.com/results?search_query=murottal+surah+yusuf+merdu',
  },
];

export const PREGNANCY_DUAS = [
  {
    id: 'dua-dzurriyah',
    title: 'Doa Memohon Keturunan Baik (QS. Ali Imran: 38)',
    arabic: 'رَبِّ هَبْ لِي مِنْ لَدُنْكَ ذُرِّيَّةً طَيِّبَةً إِنَّكَ سَمِيعُ الدُّعَاءِ',
    latin: 'Rabbi hab lii min ladunka dzurriyyatan thayyibatan innaka samii\'ud-du\'aa.',
    translation: 'Ya Tuhanku, berilah aku dari sisi-Mu seorang anak yang baik. Sesungguhnya Engkau Maha Pendengar doa.',
  },
  {
    id: 'dua-qurrata-ayun',
    title: 'Doa Penyejuk Mata & Pemimpin Orang Bertakwa (QS. Al-Furqan: 74)',
    arabic: 'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا',
    latin: 'Rabbanaa hab lanaa min azwaajinaa wa dzurriyyaatinaa qurrata a\'yunin waj\'alnaa lil-muttaqiina imaamaa.',
    translation: 'Ya Tuhan kami, anugerahkanlah kepada kami pasangan kami dan keturunan kami sebagai penyenang hati, dan jadikanlah kami pemimpin bagi orang-orang yang bertakwa.',
  },
  {
    id: 'dua-ibrahim',
    title: 'Doa Ketaatan Ibadah & Keluarga (QS. Ibrahim: 40)',
    arabic: 'رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِنْ ذُرِّيَّتِي رَبَّنَا وَتَقَبَّلْ دُعَاءِ',
    latin: 'Rabbij\'alnii muqiimash-shalaati wa min dzurriyyatii rabbanaa wa taqabbal du\'aa.',
    translation: 'Ya Tuhanku, jadikanlah aku dan anak cucuku orang-orang yang tetap melaksanakan shalat, ya Tuhan kami, perkenankanlah doaku.',
  },
  {
    id: 'dua-yunus',
    title: 'Doa Kelapangan & Kemudahan Bersalin (Doa Nabi Yunus)',
    arabic: 'لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ',
    latin: 'Laa ilaaha illaa anta subhaanaka innii kuntu minazh-zhaalimiin.',
    translation: 'Tidak ada Tuhan selain Engkau, Maha Suci Engkau. Sungguh, aku termasuk orang-orang yang zalim.',
  },
];

export const JOURNAL_MOODS = [
  { id: 'bahagia', label: 'Bahagia', emoji: '😊' },
  { id: 'tenang', label: 'Tenang', emoji: '🌿' },
  { id: 'haru', label: 'Terharu', emoji: '🥹' },
  { id: 'lelah', label: 'Lelah', emoji: '😴' },
  { id: 'mual', label: 'Mual / Kurang Fit', emoji: '🍵' },
];
