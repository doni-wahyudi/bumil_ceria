/**
 * Evidence-Based Maternal & Fetal Knowledge Articles (Indonesian)
 * References: Kemenkes RI Buku KIA, POGI, ACOG, & WHO Maternal Care Guidelines.
 */

import { EXTRA_PREGNANCY_ARTICLES } from './articlesExtraData.js';
import { FAMILY_EXTRA_ARTICLES } from './articlesFamilyData.js';

export const ARTICLE_CATEGORIES = [
  { id: 'all', label: 'Semua' },
  { id: 'keluhan', label: 'Awal & Keluhan' },
  { id: 'persalinan', label: 'Persalinan' },
  { id: 'keselamatan', label: 'Tanda Bahaya' },
  { id: 'janin', label: 'Janin & USG' },
  { id: 'nutrisi', label: 'Nutrisi & Harian' },
  { id: 'nifas', label: 'Nifas & ASI' },
  { id: 'bayi', label: 'Untuk Bayi' },
  { id: 'ayah', label: 'Untuk Ayah' },
  { id: 'khusus', label: 'Khusus & Islami' },
];

const CORE_PREGNANCY_ARTICLES = [
  {
    id: 'braxton-vs-asli',
    category: 'persalinan',
    trimesters: [2, 3],
    readMinutes: 3,
    featured: true,
    badge: 'Wajib Tahu TM 2–3',
    title: 'Perbedaan Kontraksi Braxton Hicks (Palsu) vs Kontraksi Asli',
    subtitle:
      'Cara cepat mengenali apakah perut kencang hanya latihan rahim atau sudah tanda awal persalinan.',
    summary:
      'Kontraksi Braxton Hicks bersifat tidak teratur, tidak makin kuat, dan mereda saat Mama istirahat atau minum air. Kontraksi persalinan asli datang makin teratur, makin lama, makin intens, dan tetap berjalan meski Mama berubah posisi.',
    comparisonTable: {
      headers: ['Aspek', 'Braxton Hicks (Palsu)', 'Kontraksi Asli'],
      rows: [
        ['Pola & Jarak', 'Tidak teratur, jarak berubah-ubah', 'Teratur & jarak makin rapat (misal 15 → 10 → 5 menit)'],
        ['Durasi', 'Singkat (±15–30 detik) & tidak memanjang', 'Makin lama (45–60+ detik) secara konsisten'],
        ['Intensitas', 'Ringan–sedang, tidak bertambah kuat', 'Makin lama makin kuat, sulit mengobrol saat puncak'],
        ['Lokasi Rasa', 'Umumnya di bagian depan perut saja', 'Menjalar dari punggung bawah melingkar ke perut depan & panggul'],
        ['Saat Istirahat / Minum', 'Berkurang atau hilang saat rebahan/minum air', 'Tetap lanjut dan makin kuat meski berubah posisi'],
        ['Tanda Penyerta', 'Tidak disertai pembukaan, lendir darah, atau rembesan', 'Sering diikuti lendir campur darah atau pecah ketuban'],
      ],
    },
    sections: [
      {
        heading: 'Mengenal Aturan 5-1-1 Saat Kontraksi Asli',
        bullets: [
          '5 menit: jarak antar awal kontraksi sudah sekitar 5 menit sekali secara teratur.',
          '1 menit: setiap kontraksi berlangsung sekitar 45–60 detik.',
          '1 jam: pola teratur tersebut bertahan minimal 1 jam berturut-turut (untuk anak pertama). Untuk anak kedua atau lebih, atau bila rumah jauh dari RS, berangkatlah lebih awal (misal jarak 7–10 menit).',
        ],
      },
      {
        heading: 'Langkah Tenang Saat Perut Mulai Mengencang',
        bullets: [
          'Minum 1–2 gelas air putih (dehidrasi ringan sering memicu Braxton Hicks).',
          'Ubah posisi: bila sedang berdiri/berjalan, cobalah berbaring miring kiri; bila sedang duduk lama, berjalan santai sebentar.',
          'Catat 4–6 kontraksi di Timer Kontraksi agar Mama & Papa bisa melihat pola jaraknya dengan objektif.',
        ],
      },
    ],
    whenToGoER:
      'Segera ke IGD / hubungi Sp.OG bila kontraksi terasa teratur sebelum usia 37 minggu (risiko persalinan prematur), disertai perdarahan merah segar, air ketuban merembes, atau gerakan janin berkurang drastis.',
    relatedAction: {
      label: 'Buka Timer Kontraksi 5-1-1',
      path: '/labor-tools?tab=contraction',
    },
    keywords: 'kontraksi braxton hicks palsu asli 5-1-1 perut kencang mulas melahirkan',
  },
  {
    id: 'ketuban-vs-keputihan',
    category: 'persalinan',
    trimesters: [2, 3],
    readMinutes: 3,
    featured: true,
    badge: 'Penting TM 2–3',
    title: 'Pecah Ketuban vs Keputihan atau Ngompol: Cara Membedakannya',
    subtitle:
      'Kenali ciri air ketuban merembes (KPD) agar Mama tahu kapan harus langsung menuju rumah sakit.',
    summary:
      'Air ketuban mengalir tanpa bisa ditahan otot Kegel, terasa hangat, cenderung encer bening/sedikit keruh, dan tidak berbau pesing seperti urine. Jika ragu apakah itu ketuban, selalu periksakan ke bidan/dokter (tes lakmus) daripada menunda.',
    comparisonTable: {
      headers: ['Ciri', 'Air Ketuban', 'Urine (Ngompol)', 'Keputihan Hamil'],
      rows: [
        ['Warna', 'Bening, kekuningan tipis, kadang ada bercak putih verniks', 'Kuning pucat hingga kuning pekat', 'Putih susu / bening agak kental'],
        ['Bau', 'Hambar atau agak manis tipis (tidak pesing)', 'Bau khas pesing / amonia', 'Tidak berbau menyengat (bila normal)'],
        ['Aliran', 'Bisa menyembur atau merembes terus menerus, tidak bisa ditahan', 'Keluar sebentar saat batuk/bersin lalu berhenti', 'Sedikit, menempel di celana dalam, tidak menetes deras'],
      ],
    },
    sections: [
      {
        heading: 'Tes Sederhana di Rumah Bila Ragu',
        bullets: [
          'Kosongkan kandung kemih di toilet, keringkan area kewanitaan, lalu pakai pembalut bersih (bukan tampon).',
          'Berbaring santai 20–30 menit lalu berdiri. Bila terasa cairan hangat kembali merembes membasahi pembalut tanpa bisa ditahan, besar kemungkinan itu air ketuban.',
          'Catat jam pertama kali cairan keluar, warna cairan, dan apakah gerakan janin tetap aktif — info ini sangat penting bagi dokter jaga IGD.',
        ],
      },
      {
        heading: 'Yang Harus Dihindari Setelah Ketuban Merembes',
        bullets: [
          'Jangan memasukkan apa pun ke vagina (termasuk tampon atau obat luar) dan hindari berhubungan intim untuk mencegah infeksi rahim.',
          'Jangan berendam air hangat; bila ingin membersihkan diri cukup bilas lembut dengan shower/gayung.',
        ],
      },
    ],
    whenToGoER:
      'SEGERA menuju IGD tanpa menunggu kontraksi jika air ketuban berwarna hijau/kecokelatan (tercampur mekonium), berbau tidak sedap, usia kehamilan < 37 minggu, atau disertai demam/perdarahan.',
    relatedAction: {
      label: 'Buka Mode Siaga Berangkat RS',
      path: '/emergency-ready',
    },
    keywords: 'pecah ketuban kpd rembes cairan keputihan ngompol air ketuban hijau',
  },
  {
    id: 'tanda-bahaya-kia',
    category: 'keselamatan',
    trimesters: [1, 2, 3],
    readMinutes: 4,
    featured: true,
    badge: 'Panduan Buku KIA',
    title: 'Tanda Bahaya Kehamilan (Buku KIA): Kapan Harus Langsung ke IGD?',
    subtitle:
      'Ringkasan 7 tanda merah dari Kemenkes RI yang tidak boleh ditunda pemeriksaannya oleh Mama & Papa.',
    summary:
      'Sebagian besar keluhan hamil bersifat wajar, namun 7 tanda bahaya di Buku KIA membutuhkan evaluasi medis segera demi keselamatan Mama dan si Kecil. Ingat: kondisi gawat darurat obstetri ditanggung BPJS langsung di IGD RS tanpa surat rujukan.',
    sections: [
      {
        heading: '7 Tanda Bahaya Utama Buku KIA',
        bullets: [
          'Perdarahan dari jalan lahir pada hamil muda maupun hamil tua (bercak darah segar yang makin banyak atau menggumpal).',
          'Bengkak mendadak di wajah, kelopak mata, dan tangan yang disertai sakit kepala hebat, pandangan kabur/berkunang, atau nyeri ulu hati tajam (tanda bahaya preeklamsia — cek tensi >= 140/90 mmHg).',
          'Demam tinggi (>= 38 °C) disertai menggigil atau nyeri saat buang air kecil.',
          'Air ketuban keluar sebelum waktunya (merembes atau menyembur).',
          'Gerakan janin berkurang drastis atau tidak terasa bergerak seperti biasanya (terutama setelah usia 28 minggu).',
          'Muntah terus-menerus hingga makanan/minuman sama sekali tidak bisa masuk selama 24 jam (risiko dehidrasi / hiperemesis).',
          'Sesak napas berat saat istirahat, nyeri dada, atau kejang.',
        ],
      },
      {
        heading: 'Hak Darurat BPJS di IGD',
        bullets: [
          'Bila muncul tanda bahaya di atas, Papa boleh langsung membawa Mama ke IGD RS terdekat yang bekerja sama dengan BPJS tanpa harus meminta surat rujukan Faskes 1 terlebih dahulu.',
          'Siapkan selalu KTP, Kartu BPJS/JKN Mobile, dan Buku KIA di dalam Tas Rumah Sakit.',
        ],
      },
    ],
    whenToGoER:
      'Jangan menunggu jadwal kontrol bulan depan atau menunggu pagi jika salah satu dari 7 tanda bahaya di atas terjadi. Langsung hubungi dokter/IGD terdekat.',
    relatedAction: {
      label: 'Lihat Direktori Faskes & IGD',
      path: '/hospitals',
    },
    keywords: 'tanda bahaya buku kia igd preeklamsia perdarahan demam bpjs darurat',
  },
  {
    id: 'gerakan-janin-kick-count',
    category: 'janin',
    trimesters: [2, 3],
    readMinutes: 3,
    featured: false,
    badge: 'Pantauan Harian',
    title: 'Gerakan Janin (Kick Count): Pola Normal & Mitos Jelang Lahir',
    subtitle:
      'Kapan gerakan mulai terasa, cara menghitung 10 gerakan (Cardiff), dan mengapa gerakan tidak boleh dianggap "wajar berkurang" di TM 3.',
    summary:
      'Mulai Minggu 28, menghitung gerakan janin adalah cara paling sederhana dan akurat untuk memastikan si Kecil sehat di rumah. Target sehatnya adalah minimal 10 gerakan terasa dalam waktu kurang dari 2 jam pada jam aktif si Kecil.',
    sections: [
      {
        heading: 'Kapan Gerakan Mulai Terasa?',
        bullets: [
          'Kehamilan pertama: biasanya terasa halus seperti kedutan/gelembung di Minggu 18–22.',
          'Kehamilan kedua atau lebih: sering sudah dikenali lebih awal sekitar Minggu 16–18.',
          'Mulai Minggu 28, pola tidur-bangun si Kecil makin jelas sehingga Mama bisa mulai rutin melakukan Kick Count harian.',
        ],
      },
      {
        heading: 'Mitos Penting: "Janin Jarang Bergerak di TM 3 Karena Sempit"',
        bullets: [
          'FAKTA: Memang jenis gerakannya berubah (dari salto bebas menjadi dorongan, sikutan, dan geliat), tetapi FREKUENSI gerak harian si Kecil TIDAK boleh menurun drastis menjelang persalinan.',
          'Si Kecil tetap harus bergerak aktif sampai hari persalinan tiba.',
        ],
      },
      {
        heading: 'Cara Menghitung 10 Gerakan dengan Nyaman',
        bullets: [
          'Pilih jam saat si Kecil biasanya aktif (sering kali setelah Mama makan atau malam saat santai).',
          'Berbaring miring kiri atau duduk santai sambil memegang perut, lalu hitung tendangan, putaran, dan dorongan (cegukan tidak dihitung).',
          'Bila dalam 2 jam belum mencapai 10 gerakan, minum air dingin/camilan manis tipis lalu coba ulangi 1 jam lagi sambil miring kiri; jika tetap < 10 gerakan, segera cek ke faskes.',
        ],
      },
    ],
    whenToGoER:
      'Segera periksa ke dokter/bidan (CTG / USG) bila si Kecil tidak mencapai 10 gerakan dalam 2 jam atau Mama merasa polanya jauh lebih diam dari biasanya.',
    relatedAction: {
      label: 'Buka Penghitung Tendangan',
      path: '/labor-tools',
    },
    keywords: 'gerakan janin kick count tendangan bayi jarang bergerak minggu 28 cardiff',
  },
  {
    id: 'tahap-persalinan-pembukaan',
    category: 'persalinan',
    trimesters: [3],
    readMinutes: 4,
    featured: false,
    badge: 'Bekal TM 3',
    title: 'Tanda Persalinan Sudah Dekat & Tahap Pembukaan 1–10 cm',
    subtitle:
      'Pahami perbedaan fase laten, fase aktif, dan transisi agar Mama & Papa lebih tenang saat harinya tiba.',
    summary:
      'Persalinan normal berjalan bertahap dari pembukaan 1–3 cm (fase laten yang masih bisa dijalani santai di rumah), pembukaan 4–7 cm (fase aktif saat idealnya sudah di faskes), hingga 8–10 cm (transisi menuju mengejan).',
    comparisonTable: {
      headers: ['Fase', 'Pembukaan', 'Suasana & Fokus Mama–Papa'],
      rows: [
        ['Fase Laten', '1 – 3 cm', 'Kontraksi ringan–sedang, jarak masih 10–20 menit. Makan camilan energi, mandi hangat, istirahat, ayun di Gym Ball.'],
        ['Fase Aktif', '4 – 7 cm', 'Kontraksi makin kuat tiap 3–5 menit (±60 detik). Waktu ideal sudah di ruang bersalin, fokus napas panjang & pijatan punggung Papa.'],
        ['Fase Transisi', '8 – 10 cm', 'Fase terkuat namun tersingkat. Fokus 1 tarikan napas setiap gelombang kontraksi; ikuti aba-aba bidan/dokter sebelum mengejan.'],
      ],
    },
    sections: [
      {
        heading: 'Tanda Awal Bahwa Persalinan Makin Dekat (Hitungan Hari–Minggu)',
        bullets: [
          'Turunnya kepala janin ke panggul (lightening): napas terasa sedikit lebih lega, namun frekuensi buang air kecil meningkat.',
          'Keluarnya lendir kental bercampur sedikit bercak merah muda/kecokelatan (bloody show) akibat lepasnya sumbat lendir serviks.',
          'Perut terasa lebih sering kencang dan dorongan "nesting" (ingin merapikan kamar & tas bayi).',
        ],
      },
    ],
    whenToGoER:
      'Berangkat ke RS saat pola kontraksi mencapai 5-1-1, atau langsung berangkat kapan saja bila ketuban pecah atau keluar darah segar lebih banyak dari bercak lendir biasa.',
    relatedAction: {
      label: 'Cek Kelengkapan Tas Rumah Sakit',
      path: '/hospital-bag',
    },
    keywords: 'pembukaan persalinan fase laten aktif transisi lendir darah bloody show',
  },
  {
    id: 'anemia-ttd-tips',
    category: 'nutrisi',
    trimesters: [1, 2, 3],
    readMinutes: 3,
    featured: false,
    badge: 'Kesehatan Darah',
    title: 'Anemia Ibu Hamil & Trik Minum Tablet Tambah Darah (TTD) Tanpa Mual',
    subtitle:
      'Mengapa Hb minimal 11 g/dL sangat penting dan cara mengatur jarak TTD dari teh, kopi, dan kalsium.',
    summary:
      'Volume darah ibu hamil meningkat hampir 50%, sehingga kebutuhan zat besi melonjak drastis. Minum minimal 90 tablet TTD selama kehamilan bersama air putih/Vitamin C dan memberi jeda 2 jam dari teh, kopi, susu, atau kalsium memaksimalkan penyerapan sekaligus mencegah mual.',
    sections: [
      {
        heading: 'Batas Aman Hb Ibu Hamil (WHO / Kemenkes)',
        bullets: [
          'Normal: Hb >= 11,0 g/dL (Trimester 1 & 3) atau >= 10,5 g/dL (Trimester 2).',
          'Gejala anemia ringan sering samar: cepat lelah, mengantuk terus, pusing saat berdiri, atau wajah/kelopak dalam mata pucat.',
        ],
      },
      {
        heading: 'Trik Minum TTD Agar Nyaman di Lambung & Terserap Optimal',
        bullets: [
          'Minum malam hari sebelum tidur (1–2 jam setelah makan malam) untuk mengurangi rasa mual atau enek di siang hari.',
          'Temani dengan air putih atau jus jeruk/jambu biji (Vitamin C meningkatkan penyerapan zat besi).',
          'Jarakkan minimal 2 jam dari teh, kopi, susu, atau suplemen Kalsium karena tanin dan kalsium menghambat penyerapan zat besi.',
          'Wajar bila warna BAB menjadi lebih gelap/kehitaman selama minum TTD — cukup perbanyak air putih dan buah berserat agar tidak sembelit.',
        ],
      },
    ],
    whenToGoER:
      'Diskusikan ke dokter bila Hb < 10 g/dL, jantung sering berdebar saat istirahat, atau TTD masih memicu muntah berat agar dokter dapat menyesuaikan sediaan zat besi.',
    relatedAction: {
      label: 'Atur Jadwal Suplemen & TTD',
      path: '/supplements',
    },
    keywords: 'anemia hb ttd tablet tambah darah zat besi mual kalsium teh kopi',
  },
  {
    id: 'membaca-hasil-usg',
    category: 'janin',
    trimesters: [1, 2, 3],
    readMinutes: 4,
    featured: false,
    badge: 'Panduan USG',
    title: 'Cara Membaca Singkatan Hasil USG: CRL, BPD, AC, FL, EFW & AFI',
    subtitle:
      'Tidak perlu bingung lagi saat melihat deretan angka dan kode huruf di lembar cetak USG dokter.',
    summary:
      'Setiap singkatan di lembar USG mengukur bagian tubuh spesifik si Kecil untuk memperkirakan usia kehamilan dan Taksiran Berat Janin (TBJ/EFW). Sedikit selisih ±1–2 minggu dari HPHT umumnya masih sangat wajar.',
    comparisonTable: {
      headers: ['Kode', 'Kepanjangan & Arti', 'Kapan Dipakai'],
      rows: [
        ['GS & CRL', 'Gestational Sac & Crown-Rump Length (panjang kepala–bokong)', 'TM 1 (paling akurat menentukan HPL)'],
        ['BPD & HC', 'Biparietal Diameter & Head Circumference (diameter & lingkar kepala)', 'TM 2 – TM 3'],
        ['AC', 'Abdominal Circumference (lingkar perut janin — kunci pertumbuhan berat)', 'TM 2 – TM 3'],
        ['FL', 'Femur Length (panjang tulang paha janin)', 'TM 2 – TM 3'],
        ['EFW / TBJ', 'Estimated Fetal Weight / Taksiran Berat Janin (gram)', 'TM 2 – TM 3 (margin ±10–15%)'],
        ['FHR / DJJ', 'Fetal Heart Rate / Detak Jantung Janin (normal 110–160 dpm)', 'Semua trimester'],
        ['AFI / SDP', 'Amniotic Fluid Index / indeks kecukupan air ketuban (normal AFI 8–24 cm)', 'TM 2 – TM 3'],
      ],
    },
    sections: [
      {
        heading: 'Hal Penting Lain di Kertas USG',
        bullets: [
          'Letak Plasenta (Anterior / Posterior / Fundus): semuanya normal selama TIDAK menutupi jalan lahir (Plasenta Previa) di TM 3.',
          'Presentasi Janin (Cephalic / Kepala di bawah vs Breech / Sungsang): sebelum Minggu 32 si Kecil masih sering berputar bebas, jadi jangan panik jika sempat sungsang di TM 2.',
        ],
      },
    ],
    whenToGoER:
      'Tanyakan langsung kepada Sp.OG bila DJJ di luar rentang 110–160 dpm, AFI terlalu sedikit/berlebih, atau terdapat catatan plasenta previa.',
    relatedAction: {
      label: 'Catat & Analisa Foto USG',
      path: '/usg-tracker',
    },
    keywords: 'usg crl bpd hc ac fl efw tbj afi djj fhr plasenta sungsang biometri',
  },
  {
    id: 'persiapan-menyusui-imd',
    category: 'nifas',
    trimesters: [3],
    readMinutes: 3,
    featured: false,
    badge: 'Bekal Menyusui',
    title: 'Persiapan Menyusui & IMD: Fakta Kolostrum dan Ukuran Lambung Bayi',
    subtitle:
      'Kenapa ASI hari 1–3 tampak sedikit padahal sebenarnya sudah sangat cukup untuk bayi baru lahir.',
    summary:
      'Di hari pertama lahir, ukuran lambung bayi baru lahir hanya sebesar buah ceri/kelereng (±5–7 ml). Tetesan kolostrum berwarna keemasan di hari-hari awal sangat padat antibodi dan sudah mencukupi tanpa perlu panik langsung memberi susu formula kecuali atas indikasi medis.',
    sections: [
      {
        heading: 'Keajaiban Inisiasi Menyusu Dini (IMD)',
        bullets: [
          'Setelah lahir dalam kondisi bugar, bayi diletakkan langsung skin-to-skin di dada Mama selama minimal 1 jam.',
          'Skin-to-skin menstabilkan suhu tubuh, detak jantung, dan gula darah bayi sekaligus merangsang hormon oksitosin Mama agar ASI lebih cepat lancar.',
        ],
      },
      {
        heading: 'Kunci Pelekatan (Latch-On) Bebas Lecet',
        bullets: [
          'Mulut bayi terbuka lebar (seperti menguap), dagu menempel di payudara Mama, dan sebagian besar areola bagian bawah ikut masuk (bukan hanya ujung puting).',
          'Tanda bayi cukup ASI hari 1–5: jumlah popok basah bertambah bertahap (hari 1 minimal 1x, hari 2 minimal 2x, hari 5+ minimal 6x sehari) dan warna BAB berubah dari hitam pekat menjadi kuning berbiji.',
        ],
      },
      {
        heading: 'Peran Emas Papa Sebagai "Ayah ASI"',
        bullets: [
          'Menyiapkan air minum & camilan sehat dekat Mama setiap sesi menyusui, membantu sendawakan bayi, dan melindungi Mama dari komentar yang membuat stres.',
        ],
      },
    ],
    whenToGoER:
      'Konsultasikan ke konselor laktasi/dokter anak bila puting terasa sangat sakit terus-menerus, payudara merah bengkak disertai demam (mastitis), atau bayi tampak sangat lemas/jarang pipis.',
    relatedAction: {
      label: 'Buka Panduan Nifas & ASI',
      path: '/postpartum',
    },
    keywords: 'menyusui asi imd kolostrum pelekatan latch on lambung bayi mastitis',
  },
  {
    id: 'kesehatan-mental-baby-blues',
    category: 'nifas',
    trimesters: [1, 2, 3],
    readMinutes: 3,
    featured: false,
    badge: 'Untuk Mama & Papa',
    title: 'Kesehatan Mental Bumil: Mengenal Baby Blues vs Depresi Pascapersalinan',
    subtitle:
      'Perubahan emosi selama hamil dan nifas itu nyata — ketahui cara membedakan mana yang wajar dan kapan butuh bantuan.',
    summary:
      'Hingga 70–80% ibu baru mengalami Baby Blues (mudah menangis, sensitif, cemas ringan) pada hari ke-3 hingga ke-14 pascapersalinan karena penurunan hormon drastis dan kurang tidur. Namun bila kesedihan berat bertahan lebih dari 2 minggu, itu tanda Depresi Pascapersalinan (PPD) yang perlu dukungan tenaga profesional.',
    comparisonTable: {
      headers: ['Aspek', 'Baby Blues (Wajar)', 'Depresi Pascapersalinan (PPD)'],
      rows: [
        ['Durasi', 'Muncul hari ke-3–5, membaik sendiri dalam <= 2 minggu', 'Bertahan > 2 minggu atau muncul beberapa bulan setelah lahir'],
        ['Intensitas', 'Emosi naik-turun, mudah haru/lelah, masih bisa menikmati momen bersama bayi', 'Hampa/sedih mendalam, sulit merawat diri/bayi, rasa bersalah ekstrem'],
        ['Penanganan', 'Istirahat bergantian dengan Papa, dukungan empati, nutrisi & waktu napas', 'Konsultasi dokter/psikolog — sangat bisa dipulihkan dengan terapi aman'],
      ],
    },
    sections: [
      {
        heading: 'Dukungan Praktis yang Paling Dibutuhkan Mama dari Papa',
        bullets: [
          'Dengarkan tanpa menghakimi atau langsung memberi ceramah ("sabar ya, semua ibu juga gitu") — validasi perasaan Mama jauh lebih menenangkan.',
          'Ambil alih tugas rumah/jaga bayi 1–2 jam agar Mama bisa tidur nyenyak atau mandi hangat tanpa tergesa.',
          'Luangkan waktu relaksasi napas 4-7-8 atau menulis jurnal syukur singkat bersama.',
        ],
      },
    ],
    whenToGoER:
      'Segera cari bantuan dokter/psikolog bila muncul rasa putus asa berkepanjangan, tidak bisa tidur sama sekali meski bayi tidur, atau terlintas pikiran menyakiti diri sendiri maupun bayi.',
    relatedAction: {
      label: 'Buka Jurnal & Doa Ketenangan',
      path: '/islamic-companion',
    },
    keywords: 'mental stres cemas baby blues depresi pascapersalinan ppd nifas papa emosi',
  },
  {
    id: 'tidur-aman-spd-olahraga',
    category: 'keselamatan',
    trimesters: [1, 2, 3],
    readMinutes: 3,
    featured: false,
    badge: 'Kenyamanan Fisik',
    title: 'Posisi Tidur Aman, Nyeri Tulang Kemaluan (SPD) & Tanda Stop Olahraga',
    subtitle:
      'Kenapa tidur miring kiri dianjurkan mulai TM 2, teknik bangun dari kasur (log roll), dan rambu aman berolahraga.',
    summary:
      'Mulai Trimester 2, tidur miring (terutama miring kiri) menjaga aliran darah optimal ke plasenta. Jika bangun tidur terasa nyeri di panggul depan (SPD), rapatkan kedua lutut saat berguling miring terlebih dahulu sebelum duduk.',
    sections: [
      {
        heading: 'Teknik Bangun Tidur "Log Roll" (Lindungi Otot Perut & Panggul)',
        bullets: [
          'Hindari bangun langsung seperti sit-up karena memberi tekanan besar pada garis tengah perut (diastasis recti).',
          'Tekuk kedua lutut, gulingkan seluruh tubuh menyamping ke tepi kasur, turunkan kedua kaki ke lantai, lalu dorong tubuh duduk menggunakan kedua tangan.',
        ],
      },
      {
        heading: 'Kapan Olahraga / Yoga Harus Langsung Dihentikan?',
        bullets: [
          'Muncul pusing hebat, berkunang-kunang, atau sesak napas sebelum/saat latihan ringan.',
          'Terasa nyeri perut tajam, kontraksi teratur, bercak darah, atau cairan merembes.',
          'Betis bengkak mendadak di satu sisi disertai nyeri atau rasa hangat.',
        ],
      },
    ],
    whenToGoER:
      'Hentikan latihan segera dan konsultasikan ke Sp.OG bila muncul keluhan pusing berat, flek, atau nyeri panggul tajam yang membuat Mama sulit berjalan.',
    relatedAction: {
      label: 'Buka Panduan Yoga Prenatal Aman',
      path: '/prenatal-yoga',
    },
    keywords: 'tidur miring kiri spd nyeri panggul tulang kemaluan log roll diastasis recti olahraga',
  },
];

export const PREGNANCY_ARTICLES = [
  ...CORE_PREGNANCY_ARTICLES,
  ...EXTRA_PREGNANCY_ARTICLES,
  ...FAMILY_EXTRA_ARTICLES,
];

