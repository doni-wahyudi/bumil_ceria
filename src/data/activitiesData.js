/**
 * Evidence-Based Pregnancy Daily Activities & Safe Exercise Guide
 * References: ACOG Committee Opinion No. 804 (Physical Activity During Pregnancy),
 * WHO Physical Activity Guidelines, & Kemenkes RI Buku KIA.
 */

export const ACTIVITY_CATEGORIES = [
  { id: 'all', label: 'Semua' },
  { id: 'kardio', label: 'Gerak & Kardio' },
  { id: 'otot', label: 'Panggul & Lentur' },
  { id: 'relaksasi', label: 'Napas & Bonding' },
];

export const PREGNANCY_ACTIVITIES = [
  {
    id: 'act-walk',
    title: 'Jalan Pagi Santai',
    category: 'kardio',
    trimesters: [1, 2, 3],
    minWeek: 1,
    duration: '15 - 30 menit',
    frequency: '4 - 5x / minggu',
    bestTime: '06.30 - 08.30 WIB',
    benefit:
      'Melancarkan sirkulasi darah, membantu pencernaan bebas sembelit, mengontrol gula darah & berat badan, serta membuat tidur malam lebih nyenyak.',
    howTo: [
      'Pakai sepatu datar yang empuk dengan alas anti-slip serta bawa botol minum.',
      'Mulai 5 menit langkah pelan untuk pemanasan, lanjutkan tempo santai yang masih nyaman untuk mengobrol ("talk test").',
      'Akhiri dengan pendinginan pelan 3-5 menit dan regangkan betis ringan.',
    ],
    caution:
      'Pilih rute rata dan teduh. Bila terasa ngos-ngosan, pusing, atau perut mengencang, langsung melambat dan istirahat.',
    visual: 'illustrations/act-morning-walk.jpeg',
    visualGif: 'illustrations/act-morning-walk.gif',
  },
  {
    id: 'act-sun',
    title: 'Berjemur Pagi Lembut',
    category: 'relaksasi',
    trimesters: [1, 2, 3],
    minWeek: 1,
    duration: '10 - 15 menit',
    frequency: 'Setiap pagi cerah',
    bestTime: '07.00 - 09.00 WIB (sebelum terik)',
    benefit:
      'Membantu kulit memproduksi Vitamin D alami untuk penyerapan kalsium tulang si Kecil, menguatkan imun Mama, dan menstabilkan ritme tidur malam.',
    howTo: [
      'Berjemur di teras atau halaman dengan sinar pagi lembut mengenai tangan, wajah, dan kaki.',
      'Bisa dipadukan sambil duduk santai menikmati sarapan ringan atau membaca dzikir pagi.',
      'Cukupi air putih setelah selesai agar tubuh tidak dehidrasi.',
    ],
    caution:
      'Hindari berjemur di atas pukul 09.30 saat indeks UV tinggi agar Mama tidak kepanasan atau memicu flek kulit.',
    visual: 'illustrations/act-morning-sun.jpeg',
  },
  {
    id: 'act-swim',
    title: 'Berenang & Jalan di Air',
    category: 'kardio',
    trimesters: [1, 2, 3],
    minWeek: 1,
    duration: '20 - 30 menit',
    frequency: '2 - 3x / minggu',
    bestTime: 'Pagi atau sore (kolam tidak terik)',
    benefit:
      'Daya apung air menopang bobot perut sehingga nyaris bebas tekanan pada sendi dan pinggang, sekaligus membantu meredakan kaki bengkak di TM 2 dan 3.',
    howTo: [
      'Lakukan pemanasan di tepi kolam, lalu mulai dengan berjalan pelan di kolam dangkal atau berenang gaya dada santai.',
      'Gunakan papan renang atau pelampung bila hanya ingin melatih gerak kaki dengan tenang.',
      'Segera bilas tubuh dan minum air putih setelah selesai meski tidak terasa berkeringat.',
    ],
    caution:
      'Pilih kolam bersih yang tidak licin di tepinya. Hindari melompat ke air, menyelam dalam (scuba), atau berendam di kolam air panas/jacuzzi.',
    visual: 'illustrations/act-swimming.jpeg',
    visualGif: 'illustrations/act-swimming.gif',
  },
  {
    id: 'act-yoga',
    title: 'Yoga Prenatal & Peregangan',
    category: 'otot',
    trimesters: [1, 2, 3],
    minWeek: 1,
    duration: '15 - 25 menit',
    frequency: '3 - 5x / minggu',
    bestTime: 'Pagi atau sore sebelum mandi',
    benefit:
      'Mengurangi pegal punggung dan panggul, menjaga kelenturan sendi pinggul, melatih napas persalinan, dan menenangkan pikiran.',
    howTo: [
      'Siapkan matras atau alas empuk yang tidak licin serta bantal/gym ball sesuai variasi.',
      'Lakukan transisi pose perlahan mengikuti irama napas, tanpa memaksa regangan berlebihan.',
    ],
    caution:
      'Hindari pose tengkurap, memutar perut dalam-dalam, atau terlentang rata lebih dari 3-5 menit setelah Trimester 1.',
    visual: 'illustrations/tip-cat-cow.jpg',
    visualGif: 'illustrations/tip-cat-cow.gif',
    actionRoute: '/prenatal-yoga',
    actionLabel: 'Buka Panduan Yoga & Variasi Alat',
  },
  {
    id: 'act-kegel',
    title: 'Senam Kegel (Dasar Panggul)',
    category: 'otot',
    trimesters: [1, 2, 3],
    minWeek: 1,
    duration: '5 - 8 menit',
    frequency: '2 - 3 set / hari',
    bestTime: 'Kapan saja (sambil duduk santai)',
    benefit:
      'Menguatkan otot dasar panggul penopang rahim dan kandung kemih, membantu mencegah kebocoran urine saat bersin/tertawa, dan mempercepat pemulihan nifas.',
    howTo: [
      'Pastikan kandung kemih kosong sebelum mulai berlatih.',
      'Kencangkan otot dasar panggul seolah sedang menahan aliran urine (jangan mengencangkan perut, paha, atau bokong).',
      'Tahan 5 detik sambil tetap bernapas normal, lalu lemaskan penuh 5 detik. Ulangi 10 kali per set.',
    ],
    caution:
      'Jangan lakukan Kegel saat benar-benar sedang buang air kecil agar tidak mengganggu pengosongan kandung kemih.',
    visual: 'illustrations/act-kegel.jpeg',
  },
  {
    id: 'act-breath',
    title: 'Latihan Napas 4-7-8 & Relaksasi',
    category: 'relaksasi',
    trimesters: [1, 2, 3],
    minWeek: 1,
    duration: '5 - 10 menit',
    frequency: '1 - 2x / hari atau menjelang tidur',
    bestTime: 'Sore atau sebelum tidur malam',
    benefit:
      'Menurunkan ketegangan otot dan hormon stres, membantu tidur lebih lelap, serta menjadi bekal teknik napas saat gelombang kontraksi.',
    howTo: [
      'Duduk bersila nyaman di atas bantal atau berbaring miring kiri dengan penopang guling.',
      'Tarik napas pelan lewat hidung selama 4 hitungan, tahan lembut 4-7 hitungan bila nyaman (sesuaikan napas bumil, jangan menahan sampai sesak), lalu hembuskan panjang 6-8 hitungan.',
    ],
    caution:
      'Jika menahan napas 7 detik terasa pengap di TM 3, ubah menjadi pola lembut 4 tarik dan 6 hembus tanpa menahan.',
    visual: 'illustrations/tip-deep-breath.jpg',
    visualGif: 'illustrations/tip-deep-breath.gif',
    actionModal: 'audio',
    actionLabel: 'Putar Audio Relaksasi',
  },
  {
    id: 'act-bonding',
    title: 'Stimulasi Suara & Bonding Janin',
    category: 'relaksasi',
    trimesters: [2, 3],
    minWeek: 16,
    duration: '10 - 15 menit',
    frequency: 'Setiap hari (bersama Papa)',
    bestTime: 'Malam sebelum tidur saat si Kecil aktif',
    benefit:
      'Sejak sekitar minggu 18-20 si Kecil mulai mendengar suara detak jantung, suara Mama & Papa, serta lantunan murottal yang membangun rasa aman.',
    howTo: [
      'Usap perut dengan lembut sambil memperkenalkan suara Mama dan Papa.',
      'Bacakan ayat suci, doa kebaikan, atau ceritakan kegiatan manis hari ini dengan nada hangat.',
    ],
    caution:
      'Jangan menempelkan speaker/earphone bervolume keras langsung di kulit perut; suara alami atau audio ruangan lembut jauh lebih aman.',
    visual: 'illustrations/act-bonding.jpeg',
    actionRoute: '/islamic-companion',
    actionLabel: 'Buka Murottal & Jurnal',
  },
  {
    id: 'act-perineum',
    title: 'Pijat Perineum Lembut (Persiapan Lahir)',
    category: 'otot',
    trimesters: [3],
    minWeek: 34,
    duration: '5 - 10 menit',
    frequency: '3 - 4x / minggu (mulai Mg 34)',
    bestTime: 'Setelah mandi air hangat malam hari',
    benefit:
      'Membantu melenturkan jaringan jalan lahir menjelang persalinan pervaginam agar Mama lebih nyaman dan mengurangi risiko robekan berat.',
    howTo: [
      'Cuci tangan bersih, duduk bersandar nyaman dengan lutut menekuk setelah mandi hangat.',
      'Gunakan pelumas alami aman (minyak zaitun murni / VCO) pada ibu jari, pijat lembut bagian bawah area perineum ke arah luar secara bertahap 3-5 menit tanpa rasa nyeri.',
    ],
    caution:
      'Hanya dilakukan mulai minggu ke-34 setelah memastikan kondisi kehamilan normal. Hindari bila ada plasenta previa, keputihan gatal/infeksi aktif, ketuban merembes, atau riwayat herpes genital.',
  },
];

export const EXERCISE_AVOID_LIST = [
  'Olahraga dengan risiko benturan atau jatuh (berkuda, bersepeda di jalan ramai, basket, seluncur, bela diri).',
  'Berbaring terlentang rata dalam waktu lama setelah Trimester 1 karena rahim dapat menekan pembuluh darah balik.',
  'Menahan napas sambil mengejan kuat (manuver Valsalva) saat mengangkat beban.',
  'Aktivitas di ruangan terlalu panas/lembap tanpa sirkulasi baik, sauna, atau berendam air panas > 39 C.',
  'Menyelam scuba (berisiko gelembung gas bagi janin) atau olahraga di dataran sangat tinggi (> 2.500 mdpl) bila tidak terbiasa.',
];

export const EXERCISE_STOP_SIGNALS = [
  'Pusing hebat, kepala terasa melayang, atau pandangan berkunang-kunang.',
  'Keluar bercak darah atau cairan merembes dari jalan lahir.',
  'Sesak napas sebelum mulai beraktivitas, nyeri dada, atau detak jantung berdebar tidak wajar.',
  'Kontraksi teratur yang terasa nyeri atau kram perut tajam tidak hilang setelah istirahat.',
  'Betis bengkak mendadak satu sisi disertai nyeri atau hangat saat disentuh.',
];
