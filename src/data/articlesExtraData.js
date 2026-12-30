/**
 * Extended Maternal, Fetal, Postpartum, Papa & Special-Topic Knowledge Articles (25 Articles)
 * References: Buku KIA Kemenkes RI, POGI, IDAI, WHO, ACOG, & MUI/Fikih Kedokteran Islam.
 */

export const EXTRA_PREGNANCY_ARTICLES = [
  // =========================================================================
  // PILAR 1: AWAL KEHAMILAN & KELUHAN HARIAN (4 Artikel)
  // =========================================================================
  {
    id: 'flek-implantasi-vs-bahaya',
    category: 'keluhan',
    trimesters: [1],
    readMinutes: 3,
    featured: true,
    badge: 'Wajib Tahu TM 1',
    title: 'Flek Implantasi vs Flek Tanda Bahaya (Keguguran / Ektopik)',
    subtitle:
      'Membedakan bercak ringan awal kehamilan yang wajar dengan perdarahan yang perlu segera diperiksa dokter.',
    summary:
      'Flek implantasi biasanya berupa bercak sangat sedikit berwarna merah muda atau cokelat muda tanpa gumpalan dan berhenti dalam 1–2 hari. Sebaliknya, darah merah segar yang mengalir seperti haid, bergumpal, atau disertai nyeri perut hebat/satu sisi wajib segera diperiksa ke dokter atau IGD.',
    comparisonTable: {
      headers: ['Ciri', 'Flek Implantasi (Ringan)', 'Flek / Perdarahan Bahaya'],
      rows: [
        ['Warna Darah', 'Merah muda pucat atau cokelat tua', 'Merah terang/segar atau merah pekat'],
        ['Volume', 'Sangat sedikit, hanya bercak di tisu/pantyliner', 'Banyak, membasahi pembalut, atau makin deras'],
        ['Gumpalan', 'Tidak ada gumpalan jaringan', 'Ada gumpalan darah atau jaringan'],
        ['Rasa Nyeri', 'Tidak nyeri atau kram sangat ringan sebentar', 'Kram hebat melilit, nyeri punggung bawah, atau nyeri tajam di satu sisi perut'],
        ['Durasi', 'Singkat (± beberapa jam hingga 1–2 hari)', 'Menetap, berulang, atau makin bertambah'],
      ],
    },
    sections: [
      {
        heading: 'Penyebab Flek Ringan Lain yang Bisa Terjadi di TM 1',
        bullets: [
          'Peningkatan aliran darah ke leher rahim (serviks) membuat serviks lebih sensitif, sehingga kadang muncul bercak tipis setelah hubungan intim atau pemeriksaan dalam.',
          'Meski ringan, setiap bercak setelah hasil testpack positif tetap paling bijak dilaporkan ke bidan atau dokter Sp.OG agar posisi kantung janin dipastikan berada di dalam rahim melalui USG.',
        ],
      },
      {
        heading: 'Langkah Tenang Saat Muncul Bercak',
        bullets: [
          'Gunakan pembalut biasa (bukan tampon) agar Mama dan dokter bisa menilai warna serta jumlah darah dengan akurat.',
          'Hentikan aktivitas berat, istirahat berbaring, tunda hubungan intim, dan jangan mengonsumsi obat atau jamu tanpa resep dokter.',
          'Catat waktu mulai, warna, dan ada tidaknya rasa nyeri di Pelacak Gejala sebelum berangkat periksa.',
        ],
      },
    ],
    whenToGoER:
      'Segera ke IGD jika darah berwarna merah segar dan membasahi pembalut, keluar gumpalan, nyeri perut tajam di satu sisi (waspada kehamilan ektopik), pusing seperti hendak pingsan, nyeri bahu, atau demam.',
    relatedAction: {
      label: 'Catat di Pelacak Gejala Harian',
      path: '/symptom-tracker',
    },
    keywords: 'flek implantasi perdarahan trimester 1 keguguran ektopik bercak cokelat merah darah hamil muda',
  },
  {
    id: 'mual-biasa-vs-hiperemesis',
    category: 'keluhan',
    trimesters: [1],
    readMinutes: 3,
    featured: false,
    badge: 'Panduan TM 1',
    title: 'Mual Muntah Biasa (Morning Sickness) vs Hiperemesis Gravidarum',
    subtitle:
      'Kapan mual hamil muda masih tergolong normal dan kapan Mama perlu bantuan cairan infus di rumah sakit.',
    summary:
      'Sekitar 70–80% ibu hamil mengalami mual muntah ringan–sedang di minggu ke-6 hingga ke-14 akibat lonjakan hormon hCG. Namun bila muntah terjadi terus-menerus hingga makanan/minuman sama sekali tidak masuk dan urine menjadi pekat/jarang, kondisi ini bisa mengarah ke Hiperemesis Gravidarum yang perlu penanganan medis.',
    comparisonTable: {
      headers: ['Aspek', 'Morning Sickness (Normal)', 'Hiperemesis Gravidarum'],
      rows: [
        ['Frekuensi Muntah', 'Sesekali (1–3x/hari), masih ada jam nyaman', 'Sangat sering (>4–5x/hari), hampir semua makanan/air keluar lagi'],
        ['Asupan Cairan', 'Masih bisa minum sedikit-sedikit', 'Tidak mampu menahan cairan >24 jam'],
        ['Berat Badan', 'Stabil atau turun ringan (<2 kg)', 'Turun drastis (>5% berat badan sebelum hamil)'],
        ['Warna Urine & Energi', 'Urine kuning muda, masih bisa beraktivitas ringan', 'Urine kuning pekat/sangat jarang, bibir kering, pusing hebat saat berdiri'],
      ],
    },
    sections: [
      {
        heading: 'Trik Praktis Meredakan Mual Harian',
        bullets: [
          'Makan porsi mini setiap 2–3 jam (perut kosong justru memperparah asam lambung dan mual). Simpan biskuit tawar atau roti panggang di samping tempat tidur sebelum bangun pagi.',
          'Pilih makanan bersuhu ruang atau dingin (buah potong, yogurt, puding) karena aroma masakan panas sering memicu refleks muntah.',
          'Minum air sedikit-sedikit tetapi sering (terpisah dari waktu makan utama); air jahe hangat tipis, infused lemon, atau es batu kecil sering membantu.',
          'Konsultasikan suplemen vitamin B6 atau obat antimual aman kehamilan (seperti doxylamine/ondansetron sesuai resep Sp.OG) — Mama tidak perlu menahan siksaan sendirian.',
        ],
      },
    ],
    whenToGoER:
      'Segera ke IGD jika tidak bisa minum sama sekali selama 12–24 jam, tidak buang air kecil >8 jam atau urine sangat pekat, muntah bercampur darah, jantung berdebar kencang, atau lemas hingga hampir pingsan.',
    relatedAction: {
      label: 'Catat Mual di Pelacak Gejala',
      path: '/symptom-tracker',
    },
    keywords: 'mual muntah morning sickness hiperemesis gravidarum hg dehidrasi infus trimester 1 b6 jahe',
  },
  {
    id: 'keluhan-umum-tiap-trimester',
    category: 'keluhan',
    trimesters: [1, 2, 3],
    readMinutes: 4,
    featured: false,
    badge: 'Panduan Harian',
    title: 'Keluhan Umum Tiap Trimester & Cara Aman Meredakannya',
    subtitle:
      'Solusi praktis untuk asam lambung naik (heartburn), sembelit, wasir, kram betis malam, kesemutan, dan sakit pinggang.',
    summary:
      'Perubahan hormon progesteron dan rahim yang terus membesar wajar memicu beragam keluhan fisik. Sebagian besar dapat diredakan dengan penyesuaian postur, pola makan kecil, peregangan lembut, dan hidrasi cukup sebelum memerlukan obat.',
    comparisonTable: {
      headers: ['Keluhan', 'Penyebab Utama', 'Cara Aman Meredakan'],
      rows: [
        ['Asam Lambung / Heartburn', 'Progesteron melonggarkan katup lambung + rahim menekan lambung', 'Makan porsi kecil, hindari pedas/asam/gorengan malam, jangan rebahan 2 jam usai makan, tinggikan bantal kepala'],
        ['Sembelit & Wasir', 'Gerak usus melambat + suplemen zat besi', 'Minum 8–10 gelas air/hari, tambah pepaya/pir/sayur/chia, jangan mengejan keras, gunakan pijakan kaki saat BAB'],
        ['Kram Betis Malam', 'Kelelahan otot betis, sirkulasi lambat, perubahan mineral', 'Luruskan kaki lalu tarik jari kaki ke arah lutut (dorsofleksi), kompres hangat, peregangan calf stretch sebelum tidur'],
        ['Tangan Kesemutan (CTS)', 'Penumpukan cairan menekan saraf pergelangan tangan', 'Istirahatkan tangan dari gawai, goyangkan pergelangan pelan, kompres dingin, kurangi garam berlebih'],
        ['Sakit Pinggang Bawah', 'Pusat gravitasi bergeser ke depan + ligamen melonggar', 'Gunakan sepatu datar empuk, jepit bantal di antara lutut saat tidur miring, latihan Cat-Cow & pelvic tilt'],
      ],
    },
    sections: [
      {
        heading: 'Kebiasaan Kecil yang Membuat Tubuh Lebih Nyaman',
        bullets: [
          'Bangun dari posisi tidur secara bertahap: miringkan badan terlebih dahulu, lalu dorong tubuh bangun memakai tangan untuk menghindari pusing mendadak dan tekanan pada otot perut.',
          'Gunakan pakaian longgar berbahan katun yang menyerap keringat untuk mencegah biang keringat dan gatal kulit perut; oleskan pelembap lembut usai mandi.',
          'Jangan minum obat maag, pencahar, atau pereda nyeri bebas tanpa memastikan keamanannya terlebih dahulu bersama dokter atau bidan.',
        ],
      },
    ],
    whenToGoER:
      'Segera periksa jika nyeri ulu hati terasa sangat hebat di TM 2–3 (waspada preeklamsia), bengkak kaki hanya terjadi di satu sisi disertai nyeri/kemerahan (waspada pembekuan darah/DVT), atau gatal hebat di telapak tangan/kaki pada malam hari (waspada kolestasis kehamilan).',
    relatedAction: {
      label: 'Cek Keamanan Obat di Cek Aman Bumil',
      path: '/safety-checker',
    },
    keywords: 'heartburn asam lambung gerd sembelit wasir ambeien kram betis kesemutan sakit pinggang keluhan hamil',
  },
  {
    id: 'kenaikan-berat-badan-imt',
    category: 'keluhan',
    trimesters: [1, 2, 3],
    readMinutes: 3,
    featured: false,
    badge: 'Panduan IMT KIA',
    title: 'Kenaikan Berat Badan Ideal Ibu Hamil Sesuai IMT Awal',
    subtitle:
      'Berapa kilogram kenaikan sehat selama hamil berdasarkan Indeks Massa Tubuh sebelum hamil (standar Buku KIA & IOM).',
    summary:
      'Target kenaikan berat badan setiap ibu hamil berbeda-beda tergantung IMT sebelum hamil. Kenaikan yang terlalu sedikit berisiko membuat bayi lahir dengan berat rendah (BBLR), sedangkan kenaikan terlalu cepat meningkatkan risiko diabetes gestasional dan hipertensi kehamilan.',
    comparisonTable: {
      headers: ['IMT Sebelum Hamil', 'Kategori', 'Target Total (Hamil Tunggal)', 'Rata-rata TM 2–3'],
      rows: [
        ['< 18,5 kg/m²', 'Kurus (Underweight)', '12,5 – 18 kg', '± 0,5 kg / minggu'],
        ['18,5 – 24,9 kg/m²', 'Normal', '11,5 – 16 kg', '± 0,4 kg / minggu'],
        ['25,0 – 29,9 kg/m²', 'Berat Berlebih (Overweight)', '7 – 11,5 kg', '± 0,3 kg / minggu'],
        ['≥ 30,0 kg/m²', 'Obesitas', '5 – 9 kg', '± 0,2 kg / minggu'],
      ],
    },
    sections: [
      {
        heading: 'Ke Mana Saja Perginya Berat Badan Hamil?',
        bullets: [
          'Kenaikan berat badan bukan semata-mata lemak ibu: sekitar 3–3,5 kg adalah berat janin, ±0,7 kg plasenta, ±1 kg air ketuban, ±1 kg pembesaran rahim, ±1,5 kg peningkatan volume darah, ±1,5 kg cairan tubuh, serta cadangan energi untuk menyusui.',
          'Di Trimester 1, kenaikan wajar hanya 0,5–2 kg total (bahkan bisa stabil atau turun sedikit bila Mama mual berat). Fokus utama adalah kualitas gizi, bukan memaksa timbangan naik cepat.',
        ],
      },
      {
        heading: 'Tips Sehat Menjaga Kurva Berat Badan',
        bullets: [
          'Jangan melakukan diet ketat saat hamil. Jika kenaikan melampaui target, geser camilan manis/minuman boba ke protein, buah segar, kacang, dan jalan kaki santai 20–30 menit.',
          'Catat berat badan dan pantau kurva IMT Mama setiap kontrol di menu Kesehatan Mama.',
        ],
      },
    ],
    whenToGoER:
      'Konsultasikan segera bila berat badan melonjak mendadak >1,5–2 kg dalam satu minggu disertai wajah/tangan bengkak (tanda retensi cairan/preeklamsia), atau berat badan tidak naik sama sekali sepanjang Trimester 2–3.',
    relatedAction: {
      label: 'Pantau Grafik IMT & Tensi Mama',
      path: '/maternal-vitals',
    },
    keywords: 'berat badan ideal imt bmi kurva kenaikan bb ibu hamil bblr obesitas kurus',
  },

  // =========================================================================
  // PILAR 2: TANDA BAHAYA & KONDISI MEDIS PENTING (4 Artikel)
  // =========================================================================
  {
    id: 'preeklamsia-bengkak-normal',
    category: 'keselamatan',
    trimesters: [2, 3],
    readMinutes: 4,
    featured: true,
    badge: 'Krusial TM 2–3',
    title: 'Mengenal Preeklamsia: Beda Kaki Bengkak Normal vs Preeklamsia',
    subtitle:
      'Kenali sinyal dini tekanan darah tinggi dalam kehamilan agar dapat ditangani cepat dan aman.',
    summary:
      'Preeklamsia adalah gangguan tekanan darah tinggi (≥140/90 mmHg) yang biasanya muncul setelah usia 20 minggu kehamilan, sering disertai protein dalam urine atau gangguan organ. Preeklamsia bisa muncul tanpa gejala terasa — itulah sebabnya cek tensi di setiap kontrol sangat vital.',
    comparisonTable: {
      headers: ['Aspek', 'Bengkak Hamil Normal', 'Waspada Preeklamsia'],
      rows: [
        ['Lokasi Bengkak', 'Umumnya di pergelangan kaki & punggung kaki saat sore/lama berdiri', 'Muncul mendadak di wajah, kelopak mata, jari tangan (cincin ketat), & kaki sekaligus'],
        ['Setelah Istirahat', 'Berkurang setelah tidur malam / kaki diganjal bantal', 'Tidak membaik meski sudah beristirahat cukup'],
        ['Tekanan Darah', 'Normal (<130/80 mmHg)', 'Tinggi (≥140/90 mmHg pada 2 kali pengukuran)'],
        ['Gejala Penyerta', 'Tidak ada sakit kepala hebat atau gangguan penglihatan', 'Sakit kepala berdenyut tak mempan istirahat, pandangan kabur/berkilat, nyeri ulu hati kanan atas, sesak'],
      ],
    },
    sections: [
      {
        heading: 'Siapa yang Perlu Skrining Preeklamsia Lebih Ketat?',
        bullets: [
          'Kehamilan pertama, riwayat preeklamsia pada kehamilan sebelumnya atau keluarga, hipertensi kronis, diabetes, penyakit ginjal/autoimun, kehamilan kembar, jarak antar kehamilan >10 tahun, atau IMT awal ≥30.',
          'Jika memiliki faktor risiko, dokter Sp.OG sering meresepkan kalsium dosis cukup dan aspirin dosis rendah sejak akhir TM 1 / awal TM 2 sebagai pencegahan — ikuti anjuran dokter.',
        ],
      },
      {
        heading: 'Kebiasaan Pantau Tensi yang Disarankan',
        bullets: [
          'Catat hasil tensi setiap kali kontrol (atau cek mandiri di rumah bila disarankan dokter) dalam posisi duduk tenang 5 menit dengan lengan sejajar jantung.',
          'Jangan menghentikan obat tekanan darah dari dokter secara sepihak meskipun tensi sudah terlihat membaik.',
        ],
      },
    ],
    whenToGoER:
      'Segera ke IGD jika tensi mencapai ≥140/90 mmHg disertai sakit kepala hebat, pandangan kabur/bintik cahaya, nyeri ulu hati hebat, mual muntah mendadak di TM 3, sesak napas, atau bila tensi menyentuh ≥160/110 mmHg walau tanpa keluhan.',
    relatedAction: {
      label: 'Catat Tensi di Kesehatan Mama',
      path: '/maternal-vitals',
    },
    keywords: 'preeklamsia eklamsia tensi tinggi hipertensi darah tinggi kaki bengkak protein urine keracunan kehamilan',
  },
  {
    id: 'diabetes-gestasional-ttgo',
    category: 'keselamatan',
    trimesters: [2, 3],
    readMinutes: 3,
    featured: false,
    badge: 'Skrining 24–28 Mg',
    title: 'Diabetes Gestasional (Gula Darah Tinggi saat Hamil) & Panduan Tes TTGO',
    subtitle:
      'Mengapa skrining gula darah di minggu 24–28 penting dan bagaimana mengelolanya dengan tenang.',
    summary:
      'Diabetes gestasional terjadi ketika hormon plasenta membuat kerja insulin kurang efektif sehingga kadar gula darah naik selama hamil. Kondisi ini umumnya tidak bergejala, tetapi bisa dikendalikan dengan baik lewat pola makan seimbang, gerak rutin, dan pemantauan dokter agar bayi lahir sehat.',
    comparisonTable: {
      headers: ['Tahap Tes TTGO (75g Glukosa)', 'Batas Normal Umum (IADPSG/POGI)', 'Catatan'],
      rows: [
        ['Gula Darah Puasa (GDP)', '< 92 mg/dL', 'Puasa 8–10 jam malam sebelum tes (air putih boleh)'],
        ['1 Jam Setelah Minum Glukosa', '< 180 mg/dL', 'Tetap duduk santai selama menunggu di lab'],
        ['2 Jam Setelah Minum Glukosa', '< 153 mg/dL', 'Bila ≥1 angka melewati batas, dokter menegakkan diagnosis DMG'],
      ],
    },
    sections: [
      {
        heading: 'Dampak Jika Tidak Terkontrol & Kabar Baiknya',
        bullets: [
          'Gula darah ibu yang terlalu tinggi melewati plasenta dan memicu bayi tumbuh terlalu besar (makrosomia), air ketuban berlebih, atau gula darah bayi turun sementara sesaat setelah lahir.',
          'Kabar baiknya: mayoritas ibu dengan diabetes gestasional melahirkan bayi yang sehat sepenuhnya setelah mengatur porsi karbohidrat, memperbanyak serat + protein, dan rutin jalan santai 15–20 menit sesudah makan.',
        ],
      },
      {
        heading: 'Tips Praktis Pengaturan Makan Ramah Gula Darah',
        bullets: [
          'Ganti sebagian nasi putih dengan nasi merah, kentang rebus, oatmeal, atau porsi nasi lebih kecil yang dipasangkan dengan lauk protein (ikan, telur, tempe, ayam) dan sayuran hijau dulu sebelum makan karbohidrat.',
          'Hindari minuman manis kemasan, teh manis pekat, sirup, dan kue tinggi gula saat perut kosong.',
          'Ulangi tes gula darah 6–12 minggu pascapersalinan untuk memastikan kadar gula kembali normal sepenuhnya.',
        ],
      },
    ],
    whenToGoER:
      'Hubungi dokter jika hasil gula darah mandiri sering di atas target yang ditetapkan dokter, Mama merasa sangat haus terus-menerus, lemas gemetar/keringat dingin (hipoglikemia jika memakai insulin), atau gerakan janin berkurang.',
    relatedAction: {
      label: 'Cek Jadwal Tes Lab & TTGO',
      path: '/lab-vaccines',
    },
    keywords: 'diabetes gestasional dmg gula darah tinggi ttgo ogtt tes glukosa makrosomia insulin',
  },
  {
    id: 'plasenta-previa-posisi-janin',
    category: 'janin',
    trimesters: [2, 3],
    readMinutes: 4,
    featured: false,
    badge: 'Panduan USG TM 2–3',
    title: 'Letak Plasenta (Plasenta Previa) & Posisi Janin (Kepala, Sungsang, Lintang)',
    subtitle:
      'Memahami arti "plasenta di bawah", kapan posisi janin masih bisa berputar, dan panduan aman bagi Mama.',
    summary:
      'Di Trimester 2, plasenta yang letaknya masih dekat jalan lahir sering kali akan "tertarik naik" seiring membesarnya rahim di Trimester 3. Begitu pula janin yang masih sungsang sebelum 32–34 minggu masih punya ruang cukup luas untuk berputar sendiri ke posisi kepala di bawah.',
    comparisonTable: {
      headers: ['Kondisi / Posisi', 'Arti Singkat', 'Tindak Lanjut Umum'],
      rows: [
        ['Plasenta Letak Rendah / Previa', 'Plasenta berada dekat atau menutupi sebagian/seluruh jalan lahir (serviks)', 'Evaluasi ulang USG di 32–36 minggu; hindari hubungan intim & periksa dalam; bila tetap menutupi total, persalinan aman lewat SC'],
        ['Presentasi Kepala (Cephalic)', 'Kepala bayi berada di bawah menghadap panggul — posisi paling ideal', 'Lanjutkan jalan santai & latihan panggul (pelvic tilt/gym ball)'],
        ['Sungsang (Breech)', 'Bokong atau kaki bayi berada di bawah', 'Sering masih berputar hingga 34–36 minggu; diskusikan posisi sujud/knee-chest atau pilihan persalinan dengan Sp.OG'],
        ['Lintang (Transverse)', 'Posisi bayi melintang horizontal di dalam rahim', 'Pantau lewat USG berkala; bila menetap menjelang aterm, dokter merencanakan tindakan aman (ECV atau SC)'],
      ],
    },
    sections: [
      {
        heading: 'Jika Dokter Menyebut "Plasenta Letak Rendah / Previa"',
        bullets: [
          'Jangan panik bila baru ditemukan di minggu 18–24; mayoritas plasenta letak rendah di TM 2 bergeser menjauh dari jalan lahir saat rahim berkembang.',
          'Terapkan "pelvic rest" sesuai saran dokter: hindari hubungan seksual, hindari mengangkat beban berat, dan jangan melakukan olahraga berdampak tinggi.',
          'Segera ke IGD bila muncul perdarahan merah segar dari jalan lahir meskipun TIDAK terasa sakit perut sama sekali (ciri khas plasenta previa).',
        ],
      },
      {
        heading: 'Membantu Optimalisasi Posisi Janin di TM 3',
        bullets: [
          'Hindari duduk bersandar terlalu rebah terlalu lama; duduk tegak condong sedikit ke depan di atas gym ball atau kursi membantu punggung bayi menghadap depan.',
          'Jangan pernah melakukan pijat perut ("urut bayi") ke dukun untuk memutar posisi bayi karena berisiko melepaskan plasenta atau melilit tali pusat.',
        ],
      },
    ],
    whenToGoER:
      'Segera ke IGD bila Mama memiliki plasenta previa dan mengalami flek atau perdarahan merah segar (walau tanpa nyeri), atau bila air ketuban pecah pada janin posisi sungsang/lintang.',
    relatedAction: {
      label: 'Buka Latihan Yoga & Gym Ball Aman',
      path: '/prenatal-yoga',
    },
    keywords: 'plasenta previa letak rendah sungsang breech lintang kepala masuk panggul urut bayi posisi janin',
  },
  {
    id: 'keputihan-infeksi-isk-hamil',
    category: 'keselamatan',
    trimesters: [1, 2, 3],
    readMinutes: 3,
    featured: false,
    badge: 'Cegah Kontraksi Dini',
    title: 'Keputihan Normal vs Infeksi & Infeksi Saluran Kemih (ISK) saat Hamil',
    subtitle:
      'Mengapa infeksi ringan di area intim dan saluran kemih wajib diobati tuntas selama kehamilan.',
    summary:
      'Peningkatan keputihan bening atau putih susu encer tanpa bau menyengat dan tanpa gatal (leukorea) adalah hal normal saat hamil. Namun keputihan berubah warna/gatal atau nyeri saat buang air kecil (ISK) perlu segera diobati dokter karena infeksi yang dibiarkan berisiko memicu ketuban pecah dini atau kontraksi prematur.',
    comparisonTable: {
      headers: ['Warna / Tanda Keputihan', 'Kemungkinan Penyebab', 'Tindakan'],
      rows: [
        ['Bening / putih susu, encer, tidak bau, tidak gatal', 'Leukorea fisiologis (normal akibat hormon estrogen)', 'Cukup jaga area tetap kering, ganti celana dalam katun bila lembap'],
        ['Putih bergumpal seperti keju hancur + sangat gatal', 'Infeksi jamur (Kandidiasis)', 'Periksa dokter untuk obat antijamur aman bumil (umumnya ovula/krim)'],
        ['Keabuan / putih keruh + bau amis menyengat', 'Vaginosis Bakterialis (BV)', 'Perlu antibiotik aman kehamilan dari dokter untuk cegah lahir prematur'],
        ['Kuning kehijauan, berbusa, gatal/perih', 'Trikomoniasis atau infeksi bakteri lain', 'Wajib periksa & obati bersama pasangan sesuai resep dokter'],
      ],
    },
    sections: [
      {
        heading: 'Gejala Infeksi Saluran Kemih (ISK) yang Sering Tidak Disadari',
        bullets: [
          'Rasa panas, perih, atau anyang-anyangan saat buang air kecil, ingin pipis terus tetapi keluar sedikit-sedikit, urine keruh/berbau tajam, atau nyeri di atas tulang kemaluan.',
          'Beberapa ibu hamil mengalami bakteri di urine tanpa gejala (*asymptomatic bacteriuria*) — itulah mengapa cek urine rutin di laboratorium sangat berguna.',
        ],
      },
      {
        heading: 'Kebiasaan Pencegahan Harian',
        bullets: [
          'Bilas area intim dari arah depan ke belakang (bukan sebaliknya) lalu keringkan lembut dengan tisu bersih atau handuk khusus.',
          'Hindari sabun pembersih kewanitaan berparfum atau *douching* (menyemprot bagian dalam vagina) karena justru membunuh bakteri baik.',
          'Jangan menahan buang air kecil dan cukupi minum 8–10 gelas air putih per hari.',
        ],
      },
    ],
    whenToGoER:
      'Segera periksa ke dokter/IGD bila anyang-anyangan disertai demam, menggigil, nyeri pinggang belakang/samping (tanda infeksi naik ke ginjal), atau urine bercampur darah.',
    relatedAction: {
      label: 'Cek Jadwal Tes Lab Urine',
      path: '/lab-vaccines',
    },
    keywords: 'keputihan gatal bau kuning hijau jamur isk infeksi saluran kemih anyang anyangan perih pipis',
  },

  // =========================================================================
  // PILAR 3: PEMANTAUAN JANIN, USG & KONTROL ANC (2 Artikel)
  // =========================================================================
  {
    id: 'jadwal-anc-6x-tes-lab',
    category: 'janin',
    trimesters: [1, 2, 3],
    readMinutes: 4,
    featured: true,
    badge: 'Standar Buku KIA',
    title: 'Jadwal Kontrol Kehamilan Ideal (ANC 6× Buku KIA) & Tes Lab Wajib',
    subtitle:
      'Panduan ringkas jadwal kontrol minimal, pemeriksaan USG dokter, dan tes laboratorium dari TM 1 hingga TM 3.',
    summary:
      'Kemenkes RI dalam Buku KIA terbaru merekomendasikan minimal 6 kali pemeriksaan kehamilan (ANC): 1 kali di TM 1, 2 kali di TM 2, dan 3 kali di TM 3 — dengan minimal 2 kali di antaranya diperiksa langsung oleh dokter beserta USG (TM 1 dan TM 3).',
    comparisonTable: {
      headers: ['Periode', 'Frekuensi Ideal', 'Pemeriksaan & Tes Lab Utama'],
      rows: [
        ['Trimester 1 (<12 mg)', 'Minimal 1× (oleh Dokter + USG)', 'Konfirmasi lokasi & usia janin, golongan darah & Rhesus, Hb awal, Triple Eliminasi (HIV, Sifilis, Hepatitis B), urine rutin'],
        ['Trimester 2 (13–27 mg)', 'Minimal 2× (tiap 4 minggu)', 'Tinggi fundus, DJJ, USG skrining anatomi (±20–24 mg), cek Hb ulang, tes gula darah TTGO (24–28 mg), vaksin TT/Td'],
        ['Trimester 3 (28–36 mg)', 'Tiap 2 minggu', 'Pantau pertumbuhan & posisi janin, air ketuban, cek Hb & protein urine, skrining preeklamsia, rencana persalinan (P4K)'],
        ['Aterm (37–40+ mg)', 'Tiap 1 minggu', 'Evaluasi penurunan kepala, panggul, CTG bila diperlukan, kesiapan tanda persalinan'],
      ],
    },
    sections: [
      {
        heading: 'Mengenal Pemeriksaan 10T Standar Buku KIA',
        bullets: [
          'Timbang berat badan & ukur tinggi badan, ukur Tekanan darah, nilai status gizi (LILA), ukur Tinggi fundus rahim, tentukan presentasi & Denyut Jantung Janin (DJJ).',
          'Skrining status imunisasi Tetanus (TT/Td), pemberian Tablet Tambah Darah (minimal 90 tablet), tes Laboratorium, tata laksana kasus, dan temu wicara/konseling persiapan persalinan.',
        ],
      },
      {
        heading: 'Tips Maksimalkan Waktu di Ruang Dokter',
        bullets: [
          'Bawa selalu Buku KIA fisik dan ringkasan catatan gejala/pertanyaan dari aplikasi agar tidak lupa hal penting saat berhadapan dengan dokter.',
          'Ajak Papa ikut masuk ruang USG agar sama-sama paham hasil pemeriksaan dan instruksi perawatan di rumah.',
        ],
      },
    ],
    whenToGoER:
      'Jangan menunggu jadwal kontrol rutin bila muncul tanda bahaya (perdarahan, ketuban merembes, gerak janin berkurang, demam tinggi, atau sakit kepala hebat dengan tensi tinggi).',
    relatedAction: {
      label: 'Buka Siap Kontrol & Ringkasan Dokter',
      path: '/checkup-prep',
    },
    keywords: 'jadwal anc kontrol kehamilan 6x buku kia 10t triple eliminasi tes lab wajib usg dokter',
  },
  {
    id: 'air-ketuban-lilitan-tali-pusat',
    category: 'janin',
    trimesters: [2, 3],
    readMinutes: 3,
    featured: false,
    badge: 'Edukasi Tenang USG',
    title: 'Air Ketuban (Sedikit vs Berlebih) & Fakta Lilitan Tali Pusat',
    subtitle:
      'Penjelasan tenang berbasis medis saat dokter menyebut istilah oligohidramnion, polihidramnion, atau lilitan tali pusat.',
    summary:
      'Air ketuban melindungi bayi dari benturan, membantu perkembangan paru-paru, dan memberi ruang gerak. Sementara lilitan tali pusat ditemukan pada sekitar 20–30% kehamilan normal dan sebagian besar tetap bisa melahirkan dengan aman di bawah pemantauan dokter.',
    comparisonTable: {
      headers: ['Temuan USG', 'Nilai AFI / SDP Umum', 'Arti & Penanganan Umum'],
      rows: [
        ['Ketuban Normal', 'AFI 8–24 cm (SDP 2–8 cm)', 'Ruang gerak & bantalan bayi optimal'],
        ['Ketuban Sedikit (Oligohidramnion)', 'AFI < 5 cm (SDP < 2 cm)', 'Dokter cek apakah ada rembesan ketuban atau fungsi plasenta menurun; Mama dianjurkan cukup hidrasi (2,5–3 L/hari) & pantau gerak janin ketat'],
        ['Ketuban Berlebih (Polihidramnion)', 'AFI > 24 cm (SDP > 8 cm)', 'Sering diperiksa kaitannya dengan gula darah ibu (DMG); pantau sesak napas & kontraksi dini'],
        ['Lilitan Tali Pusat (Nuchal Cord)', '1–2 lilitan longgar di leher', 'Sering terlepas sendiri karena janin masih bergerak; selama aliran darah (Doppler) & gerak janin bagus, tidak otomatis harus SC'],
      ],
    },
    sections: [
      {
        heading: 'Mitos vs Fakta Seputar Lilitan Tali Pusat',
        bullets: [
          'Mitos: "Melilitkan handuk di leher atau menjahit saat hamil bikin bayi terlilit tali pusat." Fakta: Sama sekali tidak benar! Lilitan terjadi murni karena bayi aktif berputar dan bermain di dalam ketuban.',
          'Tali pusat dilindungi lapisan jeli kenyal (*Wharton’s jelly*) yang dirancang khusus untuk melindungi pembuluh darah agar tidak mudah terjepit.',
          'Hal terpenting yang bisa Mama lakukan adalah disiplin menghitung gerakan janin harian dan menghadiri kontrol USG/CTG sesuai jadwal dokter.',
        ],
      },
    ],
    whenToGoER:
      'Segera ke IGD jika gerakan janin terasa berkurang tajam (<10 gerakan dalam 2 jam), terasa rembesan air hangat dari jalan lahir, atau perut terasa sangat tegang dan sesak mendadak.',
    relatedAction: {
      label: 'Rekam & Analisa Hasil USG',
      path: '/usg-tracker',
    },
    keywords: 'air ketuban sedikit oligohidramnion berlebih polihidramnion afi sdp lilitan tali pusat nuchal cord',
  },

  // =========================================================================
  // PILAR 4: NUTRISI, SUPLEMEN & KEAMANAN SEHARI-HARI (3 Artikel)
  // =========================================================================
  {
    id: 'isi-piringku-nutrisi-kunci',
    category: 'nutrisi',
    trimesters: [1, 2, 3],
    readMinutes: 4,
    featured: false,
    badge: 'Gizi Seimbang KIA',
    title: 'Panduan "Isi Piringku" Bumil & Nutrisi Kunci Tiap Trimester',
    subtitle:
      'Berapa tambahan porsi makan yang sebenarnya dibutuhkan (bukan makan untuk dua orang dewasa!) dan sumber pangan lokal terbaik.',
    summary:
      'Ibu hamil tidak perlu menggandakan porsi nasi. Tambahan energi yang dibutuhkan hanya ±180 kkal/hari di TM 1 (setara 1 butir telur + 1 buah pisang) dan ±300 kkal/hari di TM 2–3 (setara 1 mangkuk bubur kacang hijau atau roti isi telur + susu). Fokus utamanya adalah kepadatan protein, zat besi, kalsium, folat, dan DHA.',
    comparisonTable: {
      headers: ['Nutrisi Kunci', 'Fungsi Utama', 'Sumber Lokal Murah & Mudah'],
      rows: [
        ['Asam Folat (400–600 mcg)', 'Mencegah cacat tabung saraf & otak janin (krusial TM 1)', 'Bayam, brokoli, alpukat, kacang hijau, edamame, hati ayam matang secukupnya'],
        ['Protein (70–90 g/hari)', 'Bahan baku utama sel tubuh, organ & berat badan janin', 'Telur (2 butir/hari), ikan kembung, ayam, daging sapi, tahu, tempe'],
        ['Kalsium (1.000–1.200 mg)', 'Tulang & gigi janin + membantu mencegah preeklamsia', 'Susu pasteurisasi, yogurt, keju matang, teri nasi, tahu, brokoli'],
        ['Zat Besi (TTD) + Vit C', 'Mencegah anemia, pusing, dan perdarahan saat melahirkan', 'Daging merah, ati ampela matang (tidak tiap hari), bayam + jeruk/jambu biji'],
        ['DHA / Omega-3', 'Perkembangan otak & retina mata Si Kecil (puncak TM 2–3)', 'Ikan kembung, tongkol, sarden, salmon (matang sempurna, rendah merkuri)'],
      ],
    },
    sections: [
      {
        heading: 'Rumus Praktis "Isi Piringku" Ibu Hamil (Kemenkes RI)',
        bullets: [
          '1/3 piring makanan pokok (nasi, kentang, ubi, jagung), 1/3 piring sayuran beragam warna, dan 1/3 piring lauk pauk kaya protein (hewani + nabati) beserta buah-buahan.',
          'Tambahkan 1–2 kali makanan selingan bergizi setiap hari (misal telur rebus, kacang rebus, yogurt, atau buah potong) agar gula darah stabil dan mual berkurang.',
          'Pastikan semua daging, telur, dan ikan dimasak matang sempurna (tidak setengah matang/mentah) serta cuci bersih sayur dan buah di air mengalir.',
        ],
      },
    ],
    whenToGoER:
      'Konsultasikan ke dokter atau ahli gizi jika Mama mengalami muntah berat hingga tidak masuk makanan, alergi banyak jenis pangan, atau hasil USG menunjukkan taksiran berat janin (TBJ) di bawah kurva normal.',
    relatedAction: {
      label: 'Buka Panduan Nutrisi & Mitos Makanan',
      path: '/nutrition',
    },
    keywords: 'isi piringku nutrisi gizi kalori protein asam folat kalsium dha omega 3 ikan kembung telur makanan bumil',
  },
  {
    id: 'panduan-aman-keseharian-bumil',
    category: 'nutrisi',
    trimesters: [1, 2, 3],
    readMinutes: 4,
    featured: true,
    badge: 'FAQ Harian Bumil',
    title: 'Panduan Aman Keseharian: Hubungan Intim, Traveling, Skincare & Kafein',
    subtitle:
      'Jawaban cepat atas pertanyaan aktivitas harian yang paling sering membuat Mama & Papa ragu.',
    summary:
      'Pada kehamilan sehat tanpa komplikasi, ibu hamil tetap boleh berhubungan intim, bepergian jarak jauh, merawat kulit dengan bahan lembut, dan minum sedikit kopi. Kuncinya adalah memahami batas aman dan kondisi medis khusus yang mengharuskan penundaan.',
    comparisonTable: {
      headers: ['Aktivitas / Produk', 'Status Umum (Hamil Sehat)', 'Catatan Batas Aman'],
      rows: [
        ['Hubungan Intim', 'Aman di TM 1–3', 'Tunda jika ada flek/perdarahan, plasenta previa, riwayat lahir prematur, serviks pendek, atau ketuban rembes'],
        ['Naik Pesawat', 'Umumnya aman hingga 32–36 mg', 'Siapkan surat laik terbang (Fit to Fly) dari dokter mulai usia 28 mg; pilih kursi lorong & gerak kaki tiap 1–2 jam'],
        ['Perjalanan Mobil/Motor', 'Aman bila nyaman', 'Sabuk pengaman di bawah perut (tulang pinggul) & di antara payudara; istirahat tiap 2 jam untuk peregangan'],
        ['Kopi / Teh (Kafein)', 'Boleh dibatasi (<200 mg/hari)', 'Setara maksimal 1 cangkir kopi seduh ringan atau 2 cangkir teh; beri jeda 2 jam dari minum TTD'],
        ['Skincare', 'Pilih bahan lembut', 'Aman: Niacinamide, Hyaluronic Acid, Ceramide, Vitamin C, Sunscreen mineral. Hindari: Retinol/Retinoid, Hidrokuinon, merkuri'],
        ['Cat Rambut / Sauna', 'Hati-hati / Hindari sauna', 'Hindari berendam air sangat panas & sauna (>38,9°C); bila mewarnai rambut, tunggu setelah TM 1 di ruangan berventilasi baik'],
      ],
    },
    sections: [
      {
        heading: 'Aturan Emas Obat Bebas (OTC) Selama Hamil',
        bullets: [
          'Untuk demam atau nyeri ringan, parasetamol umumnya menjadi pilihan paling aman sesuai dosis anjuran; hindari ibuprofen, asam mefenamat, dan obat flu dekongestan oral tanpa izin dokter.',
          'Gunakan fitur Cek Aman Bumil di aplikasi ini kapan saja Mama ragu tentang kandungan skincare, obat, atau makanan tertentu.',
        ],
      },
    ],
    whenToGoER:
      'Segera periksa ke dokter jika muncul kram berulang atau bercak darah setelah berhubungan intim atau bepergian jauh, atau betis bengkak/nyeri sebelah setelah perjalanan panjang.',
    relatedAction: {
      label: 'Buka Cek Aman Skincare, Obat & Makanan',
      path: '/safety-checker',
    },
    keywords: 'hubungan intim seks hamil traveling naik pesawat fit to fly skincare retinol kafein kopi obat bebas parasetamol',
  },
  {
    id: 'kesehatan-gigi-dan-puasa-bumil',
    category: 'nutrisi',
    trimesters: [1, 2, 3],
    readMinutes: 3,
    featured: false,
    badge: 'Perawatan & Puasa',
    title: 'Kesehatan Gigi Bumil & Syarat Aman Puasa bagi Ibu Hamil',
    subtitle:
      'Mengapa gusi mudah berdarah saat hamil, kapan waktu terbaik ke dokter gigi, dan panduan aman bila ingin berpuasa.',
    summary:
      'Infeksi gusi dan gigi berlubang yang dibiarkan saat hamil berkaitan dengan meningkatnya risiko kelahiran prematur, sehingga pemeriksaan ke dokter gigi justru sangat dianjurkan (waktu ternyaman di Trimester 2). Sementara untuk berpuasa, ibu hamil diberi keringanan syariat dan wajib mendahulukan keselamatan ibu serta janin.',
    sections: [
      {
        heading: 'Merawat Gigi & Gusi Selama Kehamilan',
        bullets: [
          'Hormon kehamilan membuat pembuluh darah gusi lebih sensitif dan mudah bengkak/berdarah saat menyikat gigi (*pregnancy gingivitis*). Gunakan sikat gigi berbulu ekstra lembut dan pasta gigi berfluoride.',
          'Jika baru saja muntah di TM 1, jangan langsung menyikat gigi karena asam lambung melemahkan email gigi — berkumurlah dulu dengan air putih atau larutan air + sejumput baking soda, lalu tunggu 30 menit sebelum sikat gigi.',
          'Scaling (pembersihan karang gigi) dan tambal gigi aman dilakukan saat hamil, paling nyaman di Trimester 2 (minggu 14–27). Selalu beri tahu dokter gigi bahwa Mama sedang hamil.',
        ],
      },
      {
        heading: 'Syarat Aman Jika Ibu Hamil Ingin Mencoba Berpuasa',
        bullets: [
          'Konsultasikan lebih dulu ke dokter Sp.OG: pastikan kehamilan sehat tanpa anemia berat, diabetes gestasional, pertumbuhan janin terhambat, ketuban sedikit, atau muntah berat.',
          'Saat sahur, pilih karbohidrat kompleks (nasi merah/oatmeal), protein tinggi (telur/ikan/daging), sayur, serta penuhi 8 gelas air dari berbuka hingga sahur dengan pola 2-4-2.',
          'Segera batalkan puasa tanpa ragu bila Mama merasa pusing berkunang-kunang, sangat lemas, mual muntah, kontraksi teratur, urine pekat sekali, atau gerakan janin melambat.',
        ],
      },
    ],
    whenToGoER:
      'Segera ke dokter gigi atau IGD jika sakit gigi disertai bengkak pipi/wajah, demam, atau sulit menelan; dan segera batalkan puasa serta periksa bila gerakan janin berkurang drastis.',
    relatedAction: {
      label: 'Buka Bumil Islami & Jurnal',
      path: '/islamic-companion',
    },
    keywords: 'gigi berlubang gusi berdarah scaling dokter gigi puasa ramadan ibu hamil sahur buka',
  },

  // =========================================================================
  // PILAR 5: PERSIAPAN PERSALINAN & MELAHIRKAN (4 Artikel)
  // =========================================================================
  {
    id: 'persalinan-normal-vs-sc-eracs',
    category: 'persalinan',
    trimesters: [2, 3],
    readMinutes: 4,
    featured: true,
    badge: 'Persiapan Lahir',
    title: 'Persalinan Normal vs Operasi Caesar (SC) & Metode ERACS',
    subtitle:
      'Mengenal perbedaan proses, indikasi medis, serta pemulihan agar Mama siap mental dengan metode mana pun.',
    summary:
      'Baik persalinan pervaginam (normal) maupun operasi Caesar (SC/ERACS) adalah cara mulia dan sah untuk melahirkan buah hati dengan selamat. Memahami keduanya membantu Mama & Papa menyusun rencana persalinan sekaligus tetap tenang jika dokter merekomendasikan SC demi keselamatan.',
    comparisonTable: {
      headers: ['Aspek', 'Persalinan Normal (Pervaginam)', 'Operasi Caesar (SC / ERACS)'],
      rows: [
        ['Indikasi Umum', 'Janin kepala di bawah, tidak ada sumbatan plasenta, ibu & janin stabil', 'Plasenta previa total, posisi lintang, gawat janin, preeklamsia berat, bekas SC tertentu, panggul sempit'],
        ['Anestesi', 'Tanpa obat bius atau ILA/Epidural bila diinginkan', 'Umumnya bius spinal (Mama tetap sadar mendengar tangis pertama bayi)'],
        ['Lama Rawat RS', '± 1–2 hari (bila tanpa komplikasi)', '± 2–3 hari (ERACS memungkinkan mobilisasi lebih cepat ±6–12 jam pascaoperasi)'],
        ['Fokus Pemulihan', 'Perawatan luka perineum/jahitan, senam Kegel, cegah sembelit', 'Perawatan luka sayatan perut agar kering & bersih, hindari angkat beban lebih berat dari bayi selama 4–6 minggu'],
      ],
    },
    sections: [
      {
        heading: 'Apa Itu Metode ERACS pada Operasi Caesar?',
        bullets: [
          'ERACS (*Enhanced Recovery After Cesarean Surgery*) adalah protokol perawatan menyeluruh sebelum, saat, dan sesudah SC — bukan sekadar teknik jahit.',
          'Protokolnya meliputi puasa lebih singkat (minum cairan jernih hingga 2 jam sebelum operasi), manajemen nyeri multimodal, pelepasan kateter lebih awal, dan mobilisasi dini bertahap agar Mama lebih cepat nyaman memeluk dan menyusui bayi.',
        ],
      },
      {
        heading: 'Pesan Penting untuk Hati Mama',
        bullets: [
          'Tidak ada "ibu yang kurang sempurna" karena melahirkan lewat SC maupun normal. Ukuran keberhasilan persalinan adalah Ibu sehat, Bayi selamat, dan Mama merasa didampingi penuh kasih.',
        ],
      },
    ],
    whenToGoER:
      'Pascapersalinan (normal atau SC), segera ke dokter/IGD bila demam ≥38°C, luka jahitan bernanah/terbuka/bau, nyeri perut makin hebat, atau perdarahan membasahi >1 pembalut penuh dalam 1 jam.',
    relatedAction: {
      label: 'Susun Rencana Persalinan (Birth Plan)',
      path: '/birth-plan',
    },
    keywords: 'persalinan normal pervaginam operasi caesar sc eracs pemulihan indikasi medis melahirkan',
  },
  {
    id: 'manajemen-nyeri-persalinan',
    category: 'persalinan',
    trimesters: [3],
    readMinutes: 4,
    featured: false,
    badge: 'Bekal Ruang Bersalin',
    title: 'Manajemen Nyeri Persalinan: Teknik Alami, Peran Papa & Opsi Medis',
    subtitle:
      'Cara meredakan gelombang kontraksi dengan napas, gerak, pijatan Papa, hingga pilihan pereda nyeri medis seperti ILA/Epidural.',
    summary:
      'Nyeri kontraksi datang bergelombang (±1 menit) lalu selalu diikuti jeda istirahat. Mengombinasikan napas panjang, posisi tegak/goyang panggul, dukungan hangat Papa, serta opsi pereda nyeri medis bila dibutuhkan membuat proses bersalin jauh lebih terkendali.',
    sections: [
      {
        heading: 'Teknik Alami yang Terbukti Membantu (Bisa Dilatih Sejak TM 3)',
        bullets: [
          'Napas Relaksasi (4-6 atau *slow breathing*): Tarik napas pelan lewat hidung 4 hitungan, embuskan panjang lembut lewat mulut 6 hitungan sambil melemaskan rahang dan bahu (rahang yang rileks membantu otot panggul ikut rileks).',
          'Posisi Tegak & *Gym Ball*: Duduk menggoyangkan panggul membentuk angka 8, bersandar ke depan memeluk Papa atau bantal di atas ranjang, atau berjalan pelan memanfaatkan gravitasi untuk membantu kepala bayi turun.',
          'Kompres Hangat & Mandi Air Hangat: Tempelkan botol/kompres hangat di punggung bawah atau perut bagian bawah saat kontraksi terasa menjalar.',
        ],
      },
      {
        heading: 'Teknik Pijat Papa (*Counter-Pressure* & *Double Hip Squeeze*)',
        bullets: [
          'Saat kontraksi memuncak, Papa dapat menekan pangkal telapak tangan dengan mantap ke tulang ekor/punggung bawah Mama (*counter-pressure*) untuk meredakan nyeri punggung.',
          'Di sela kontraksi, ingatkan Mama menyesap air putih/kurma, usap keringat dengan handuk sejuk, dan bisikkan kalimat penguat serta doa.',
        ],
      },
      {
        heading: 'Opsi Pereda Nyeri Medis (Diskusikan Sebelum HPL)',
        bullets: [
          'ILA (*Intrathecal Labour Analgesia*) / Epidural: Obat pereda nyeri melalui punggung bawah oleh dokter anestesi yang meredakan nyeri kontraksi secara signifikan sambil menjaga Mama tetap sadar penuh.',
          'Tanyakan sejak kontrol TM 3 apakah rumah sakit pilihan Mama menyediakan layanan ILA/Epidural 24 jam serta estimasi biayanya.',
        ],
      },
    ],
    whenToGoER:
      'Hubungi tenaga medis di ruang bersalin bila Mama merasa dorongan mengejan tak tertahankan sebelum pembukaan lengkap, nyeri perut menetap tajam tanpa jeda istirahat, atau pusing hebat.',
    relatedAction: {
      label: 'Latihan Gerak & Gym Ball di Yoga Prenatal',
      path: '/prenatal-yoga',
    },
    keywords: 'manajemen nyeri persalinan teknik napas gym ball counter pressure pijat papa ila epidural',
  },
  {
    id: 'induksi-dan-lewat-hpl',
    category: 'persalinan',
    trimesters: [3],
    readMinutes: 3,
    featured: false,
    badge: 'Panduan 39–41 Mg',
    title: 'Induksi Persalinan & Kehamilan Lewat HPL (>40 Minggu)',
    subtitle:
      'Apa yang terjadi jika Si Kecil belum juga lahir melewati tanggal HPL dan bagaimana cara kerja induksi medis.',
    summary:
      'HPL (Hari Perkiraan Lahir) adalah estimasi 40 minggu — hanya sekitar 5% bayi lahir tepat di tanggal HPL. Kehamilan 39–40 minggu 6 hari masih aterm penuh. Bila mendekati 41 minggu atau ada indikasi medis tertentu, dokter dapat menawarkan induksi untuk menjaga plasenta tetap optimal.',
    sections: [
      {
        heading: 'Kapan Dokter Biasanya Menyarankan Induksi Persalinan?',
        bullets: [
          'Usia kehamilan melewati 41 minggu (*post-term*) di mana fungsi plasenta mulai menurun.',
          'Ketuban pecah dini (KPD) tetapi kontraksi belum juga datang setelah waktu observasi.',
          'Kondisi medis ibu/janin seperti hipertensi/preeklamsia, diabetes gestasional, air ketuban sangat sedikit, atau pertumbuhan janin melambat.',
        ],
      },
      {
        heading: 'Metode Induksi Medis yang Umum Digunakan',
        bullets: [
          'Pematangan serviks: bila mulut rahim masih kaku/belum membuka (skor Bishop rendah), dokter dapat memakai balon kateter (Foley) atau obat prostaglandin dosis terukur.',
          'Infus oksitosin (*pitocin*): diberikan bertahap lewat infus dengan pemantauan detak jantung janin (CTG) untuk memicu kontraksi teratur.',
          'Hindari cara induksi ekstrem tanpa pengawasan dokter (seperti minum minyak jarak/castor oil atau jamu perangsang kontraksi) karena bisa memicu kontraksi berlebihan dan gawat janin.',
        ],
      },
      {
        heading: 'Pertanyaan Penting untuk Ditanyakan ke Sp.OG',
        bullets: [
          '"Apakah kondisi plasenta, air ketuban, dan CTG Si Kecil masih sangat baik bila kita menunggu beberapa hari lagi?"',
          '"Metode induksi apa yang paling cocok untuk kondisi serviks saya saat ini, dan berapa lama proses evaluasinya?"',
        ],
      },
    ],
    whenToGoER:
      'Saat melewati HPL (40+ minggu), pantau gerakan janin jauh lebih teliti setiap hari dan segera ke IGD bila gerakan berkurang, ketuban rembes (apalagi berwarna hijau/kecokelatan), atau kontraksi teratur mulai datang.',
    relatedAction: {
      label: 'Cek Ulang Perkiraan HPL & Usia Hamil',
      path: '/calculator',
    },
    keywords: 'induksi persalinan lewat hpl 40 minggu 41 minggu post term balon foley oksitosin ctg',
  },
  {
    id: 'panduan-bpjs-persalinan',
    category: 'persalinan',
    trimesters: [1, 2, 3],
    readMinutes: 4,
    featured: false,
    badge: 'Wajib Tahu Papa & Mama',
    title: 'Panduan Praktis BPJS Kesehatan untuk Kontrol & Persalinan',
    subtitle:
      'Alur kontrol FKTP, kapan bisa langsung ke IGD RS tanpa rujukan, dan cara mengurus BPJS bayi baru lahir.',
    summary:
      'BPJS Kesehatan menanggung pemeriksaan kehamilan (ANC), persalinan normal di Faskes Tingkat Pertama (Puskesmas/Klinik/Bidan jejaring), maupun persalinan di Rumah Sakit (termasuk SC) bila terdapat indikasi medis atau kondisi gawat darurat — selama kepesertaan aktif dan alurnya diikuti dengan benar.',
    sections: [
      {
        heading: 'Alur Kontrol & Persalinan Normal vs Indikasi Medis RS',
        bullets: [
          'Kontrol rutin & persalinan normal tanpa penyulit ditanggung di Faskes 1 (FKTP) tempat Mama terdaftar (atau jejaring bidannya). Manfaatkan juga USG dokter di Puskesmas/FKTP.',
          'Jika ditemukan penyulit medis (mis. plasenta previa, preeklamsia, sungsang, bekas SC, anemia berat, ketuban sedikit), dokter FKTP akan menerbitkan Surat Rujukan ke Poli Kandungan RS rujukan.',
          'Kondisi Gawat Darurat (perdarahan hebat, ketuban pecah, kejang/preeklamsia berat, gawat janin, atau pembukaan sudah maju saat tiba) dapat langsung masuk IGD rumah sakit mana pun yang bekerja sama dengan BPJS tanpa perlu rujukan Faskes 1 terlebih dahulu.',
        ],
      },
      {
        heading: 'Checklist Penting Sebelum HPL (Biar Papa Tidak Panik)',
        bullets: [
          'Cek status kepesertaan BPJS Mama di aplikasi Mobile JKN jauh-jauh hari (pastikan tidak ada tunggakan iuran).',
          'Siapkan fotokopi KTP Mama & Papa, KK, Kartu BPJS/JKN, Buku KIA, dan surat rujukan aktif di map khusus dalam Tas Rumah Sakit.',
          'Segera daftarkan BPJS Bayi Baru Lahir paling lambat 28 hari sejak tanggal lahir (untuk peserta PBI/PPU/PBPU aktif) menggunakan Surat Keterangan Lahir (SKL) dari RS/Bidan agar layanan bayi bila butuh rawat/NICU langsung terjamin.',
        ],
      },
    ],
    whenToGoER:
      'Jangan menunda ke IGD demi mengurus surat rujukan bila terjadi perdarahan, pecah ketuban, nyeri hebat, atau tanda gawat darurat — keselamatan Mama dan Si Kecil selalu nomor satu.',
    relatedAction: {
      label: 'Hitung Estimasi di Simulasi Biaya & BPJS',
      path: '/cost-simulator',
    },
    keywords: 'bpjs kesehatan persalinan fktp rujukan igd gawat darurat mobile jkn bpjs bayi 28 hari biaya melahirkan',
  },

  // =========================================================================
  // PILAR 6: NIFAS, MENYUSUI & PERAWATAN BAYI BARU LAHIR (3 Artikel)
  // =========================================================================
  {
    id: 'nifas-40-hari-lokia-jahitan',
    category: 'nifas',
    trimesters: [3],
    readMinutes: 4,
    featured: false,
    badge: 'Bekal Masa Nifas',
    title: 'Pemulihan Masa Nifas 40 Hari: Darah Nifas (Lokia) & Perawatan Luka',
    subtitle:
      'Mengenal perubahan warna darah nifas yang normal, cara merawat jahitan normal atau luka SC, dan tanda infeksi.',
    summary:
      'Tubuh Mama membutuhkan waktu minimal 6 minggu (40–42 hari) untuk memulihkan rahim, hormon, dan luka persalinan. Memahami perubahan normal darah nifas (lokia) membantu Mama membedakan pemulihan sehat dengan perdarahan pascapersalinan yang butuh bantuan dokter.',
    comparisonTable: {
      headers: ['Hari Pasca-Lahir', 'Jenis Lokia', 'Warna & Jumlah Normal'],
      rows: [
        ['Hari 1–4', 'Lokia Rubra', 'Merah segar/gelap seperti haid deras, kadang ada gumpalan kecil (< ukuran koin)'],
        ['Hari 5–10', 'Lokia Serosa', 'Merah muda hingga kecokelatan, lebih encer dan volume mulai berkurang'],
        ['Hari 11–28+ (s.d. 6 mg)', 'Lokia Alba', 'Putih kekuningan/krem, sedikit, tanpa bau busuk'],
      ],
    },
    sections: [
      {
        heading: 'Perawatan Luka Jahitan Normal (Perineum) vs Luka Operasi SC',
        bullets: [
          'Luka jahitan normal: bilas lembut dengan air hangat dari depan ke belakang setiap selesai BAK/BAB, keringkan dengan menepuk lembut (jangan digosok), ganti pembalut setiap 3–4 jam, dan duduk di bantal empuk bila terasa ngilu.',
          'Luka operasi SC: jaga perban tahan air tetap kering sesuai jadwal kontrol luka, jangan mengoleskan ramuan/minyak/bedak tradisional ke bekas sayatan, pakai celana dalam berpinggang tinggi (di atas garis luka), dan sangga perut dengan bantal saat batuk atau tertawa.',
          'Makan tinggi protein (telur, ikan gabus/kembung, ayam, tahu/tempe — tidak ada pantangan amis kecuali alergi!) adalah kunci paling cepat agar jahitan lekas menyatu.',
        ],
      },
      {
        heading: 'Kontrol Nifas (KF 1–4 Buku KIA)',
        bullets: [
          'Jangan lewatkan jadwal kontrol nifas di hari ke-1–2, hari ke-3–7, hari ke-8–28, dan hari ke-29–42 untuk mengecek involusi rahim, luka jahitan, tekanan darah, mental ibu, serta pilihan KB pascapersalinan.',
        ],
      },
    ],
    whenToGoER:
      'Segera ke IGD jika darah nifas membasahi >1 pembalut penuh dalam 1 jam, keluar gumpalan sebesar bola pingpong, cairan berbau busuk menyengat, demam ≥38°C, luka sayatan merah/bengkak/keluar nanah, atau darah kembali merah deras setelah sebelumnya sudah kecokelatan.',
    relatedAction: {
      label: 'Buka Mode Pasca-Persalinan & Nifas',
      path: '/postpartum',
    },
    keywords: 'nifas 40 hari lokia darah nifas jahitan perineum luka sc caesar infeksi ikan gabus protein',
  },
  {
    id: 'tantangan-menyusui-minggu-pertama',
    category: 'nifas',
    trimesters: [3],
    readMinutes: 4,
    featured: false,
    badge: 'Sukses ASI Eksklusif',
    title: 'Tantangan Menyusui Minggu Pertama: Latch On, Puting Lecet & Mastitis',
    subtitle:
      'Kunci pelekatan nyaman bebas nyeri dan cara membedakan payudara penuh normal dengan sumbatan/mastitis.',
    summary:
      'Menyusui seharusnya terasa tarikan lembut, bukan nyeri tajam seperti digigit. Hampir semua kasus puting lecet dan payudara bengkak di minggu pertama berasal dari pelekatan (latch on) yang terlalu dangkal dan dapat segera membaik begitu posisi diperbaiki.',
    comparisonTable: {
      headers: ['Kondisi', 'Ciri Khas', 'Penanganan Awal yang Tepat'],
      rows: [
        ['Payudara Penuh Normal', 'Terasa hangat, berat, penuh di kedua sisi (hari ke-3–5), ASI mengalir lancar', 'Susui bayi sesering mungkin (8–12×/hari) sesuai permintaan bayi'],
        ['Payudara Bengkak (Engorgement)', 'Keras, kencang, mengilap, kulit hangat, bayi sulit melekat', 'Kompres dingin 10–15 menit di sela menyusui, perah sedikit tangan (*reverse pressure softening*) agar areola lentur sebelum menyusui'],
        ['Saluran Tersumbat (Clogged Duct)', 'Benjolan lokal nyeri di satu area payudara, tanpa demam tinggi', 'Tetap susui rutin, kompres dingin untuk radang, hindari memijat terlalu keras; konsultasikan bila tak membaik 24–48 jam'],
        ['Mastitis (Radang / Infeksi)', 'Area payudara merah panas & nyeri hebat + demam ≥38°C & badan meriang seperti flu', 'Tetap teruskan menyusui/memerah + segera periksa dokter untuk evaluasi antibiotik aman busui'],
      ],
    },
    sections: [
      {
        heading: 'Cek 4 Tanda Pelekatan (Latch On) yang Benar — Rumus AMUBIDA',
        bullets: [
          'Areola bagian bawah masuk hampir seluruhnya ke mulut bayi (bukan hanya ujung puting).',
          'Mulut bayi terbuka lebar seperti menguap, bibir bawah terlipat keluar (*dower*), dan dagu bayi menempel erat pada payudara Mama.',
          'Terdengar bunyi tegukan lembut ("gluk... gluk...") tanpa bunyi mengecap (*clicking*) dan pipi bayi membulat (tidak kempot).',
          'Jika puting terasa perih saat mengisap, lepaskan isapan perlahan dengan menyelipkan jari kelingking bersih ke sudut mulut bayi lalu ulangi pelekatan. Oleskan setetes ASI akhir atau salep lanolin murni di antara sesi.',
        ],
      },
    ],
    whenToGoER:
      'Segera ke dokter atau konselor laktasi bila Mama demam ≥38°C disertai payudara merah panas (mastitis), puting berdarah parah, atau bayi tampak selalu lemas mengantuk dan pipis sangat jarang.',
    relatedAction: {
      label: 'Buka Pelacak Menyusui & Nifas',
      path: '/postpartum',
    },
    keywords: 'menyusui asi latch on pelekatan amubida puting lecet payudara bengkak engorgement mastitis clogged duct',
  },
  {
    id: 'perawatan-bayi-baru-lahir-101',
    category: 'nifas',
    trimesters: [3],
    readMinutes: 4,
    featured: true,
    badge: 'Newborn 101 (IDAI)',
    title: 'Perawatan Bayi Baru Lahir: Tanda Cukup ASI, Kuning, Tali Pusat & Tidur Aman',
    subtitle:
      'Bekal dasar Mama & Papa untuk 28 hari pertama kehidupan Si Kecil merujuk panduan IDAI & Buku KIA.',
    summary:
      'Bayi baru lahir tidak bisa bicara, tetapi popok basah, warna kulit, dan pola bangunnya memberi sinyal sangat jelas. Menguasai 4 pilar dasar (cukup ASI, pantau kuning, rawat tali pusat kering, dan tidur terlentang aman) membuat minggu pertama di rumah jauh lebih tenang.',
    comparisonTable: {
      headers: ['Usia Bayi', 'Minimal Popok Basah (Pipis)', 'Warna BAB (Tinja) Normal'],
      rows: [
        ['Hari ke-1', '1–2 popok basah', 'Hitam kehijauan pekat & lengket (mekonium)'],
        ['Hari ke-2', '2–3 popok basah', 'Hijau kecokelatan transisi'],
        ['Hari ke-3–4', '3–5 popok basah', 'Cokelat kehijauan mulai melunak'],
        ['Hari ke-5 ke atas', '≥ 6 popok basah/hari (urine jernih/kuning pucat)', 'Kuning cerah berbiji-biji lembut (khas bayi ASI)'],
      ],
    },
    sections: [
      {
        heading: 'Kuning Normal (Fisiologis) vs Kuning Bahaya (Ikterus)',
        bullets: [
          'Kuning ringan yang muncul di hari ke-3–4 dan hanya di wajah/dada sering kali normal dan membaik dengan menyusui lebih sering (8–12×/hari) agar bilirubin terbuang lewat BAB/pipis.',
          'Waspada & segera periksa dokter anak bila kuning muncul dalam 24 jam pertama lahir, menyebar cepat hingga perut/tangan/telapak kaki, bayi tampak sangat mengantuk sulit dibangunkan menyusu, atau BAB berwarna pucat seperti dempul.',
        ],
      },
      {
        heading: 'Tali Pusat, Tidur Aman (Safe Sleep) & Skrining SHK',
        bullets: [
          'Perawatan Tali Pusat (WHO & IDAI): cukup bersihkan dengan air bersih saat mandi lalu keringkan dengan kasa/handuk lembut dan biarkan terbuka kering (tanpa alkohol, betadine, koin, atau ramuan). Umumnya puput dalam 5–14 hari.',
          'Tidur Aman: selalu tidurkan bayi dalam posisi **terlentang** di kasur datar yang cukup kokoh, tanpa bantal empuk/selimut tebal/boneka di sekitar wajah bayi untuk mencegah risiko SIDS.',
          'Pastikan Si Kecil mendapat layanan **SHK (Skrining Hipotiroid Kongenital)** di usia 48–72 jam, imunisasi HB-0, serta vitamin K1 di faskes sebelum pulang.',
        ],
      },
    ],
    whenToGoER:
      'Segera ke IGD jika suhu bayi ≥38°C atau <36,5°C, napas cepat (>60×/menit) atau dada tampak tertarik dalam saat bernapas, bibir kebiruan, tali pusat bernanah/bau/merah meluas, kejang, atau bayi menolak menyusu terus-menerus.',
    relatedAction: {
      label: 'Cek Checklist Dokumen & Imunisasi Bayi',
      path: '/newborn-docs',
    },
    keywords: 'bayi baru lahir newborn idai tanda cukup asi pipis popok kuning ikterus tali pusat safe sleep shk',
  },

  // =========================================================================
  // PILAR 7: PERAN PAPA & TOPIK TAMBAHAN KHUSUS (5 Artikel)
  // =========================================================================
  {
    id: 'papa-siaga-handbook',
    category: 'khusus',
    trimesters: [1, 2, 3],
    readMinutes: 4,
    featured: true,
    badge: 'Khusus Papa Siaga',
    title: 'Buku Saku Papa Siaga: Mendampingi Mama di TM 1–3, Ruang Bersalin & Nifas',
    subtitle:
      'Panduan konkret bagi suami agar kehadiran Papa benar-benar meringankan fisik dan menenangkan hati Mama.',
    summary:
      'Dukungan emosional dan praktis dari suami terbukti secara klinis menurunkan tingkat kecemasan ibu, memperpendek durasi persalinan, dan menekan risiko depresi pascapersalinan. Papa tidak harus serba tahu — cukup hadir penuh, proaktif, dan menjadi tameng ketenangan Mama.',
    sections: [
      {
        heading: 'Peran Kunci Papa dari Trimester 1 hingga 3',
        bullets: [
          'Trimester 1: Ambil alih urusan dapur yang beraroma tajam saat Mama mual, siapkan camilan pagi di samping kasur, dan dengarkan keluhan tanpa menghakimi ("kok manja banget").',
          'Trimester 2: Temani kontrol USG, mulai ajak Si Kecil mengobrol dekat perut Mama (suara bass Papa mulai dikenali janin sejak ±18–20 minggu!), dan rapikan rencana biaya/BPJS.',
          'Trimester 3: Kuasai rute tercepat + rute alternatif ke RS, pastikan bensin kendaraan tidak pernah di bawah setengah, hafalkan posisi Tas RS & map dokumen, dan pahami tanda kontraksi asli 5-1-1.',
        ],
      },
      {
        heading: 'Tugas Emas Papa di Ruang Bersalin',
        bullets: [
          'Menjadi "penjaga ketenangan" dan juru bicara Birth Plan Mama kepada bidan/dokter saat Mama sedang fokus menghadapi kontraksi.',
          'Bantu pijat punggung (*counter-pressure*), suapi air putih/kurma di jeda kontraksi, dan tetap tenang — ketenangan Papa menular langsung ke hormon oksitosin Mama.',
        ],
      },
      {
        heading: 'Peran Papa di 40 Hari Masa Nifas (Saat Paling Rawan Lelah)',
        bullets: [
          'Lakukan **pijat oksitosin** lembut di sepanjang kiri-kanan tulang belakang punggung Mama selama 3–5 menit sebelum menyusui untuk membantu kelancaran ASI.',
          'Pasang badan menghadapi komentar sensitif dari tamu/lingkungan soal bentuk tubuh atau ASI Mama, dan ambil alih tugas ganti popok/sendawakan bayi di malam hari agar Mama bisa tidur sambung.',
        ],
      },
    ],
    whenToGoER:
      'Papa adalah garda terdepan pendeteksi *Baby Blues* yang berubah menjadi Depresi Pascapersalinan: jika setelah 2 minggu melahirkan Mama masih menangis terus, sangat cemas, atau menarik diri dari bayi, segera dampingi Mama berkonsultasi ke dokter/psikolog.',
    relatedAction: {
      label: 'Buka Mode Siaga Berangkat Lahiran',
      path: '/emergency-ready',
    },
    keywords: 'papa siaga suami pendamping ruang bersalin pijat oksitosin counter pressure peran ayah nifas',
  },
  {
    id: 'kehamilan-kembar-gemelli',
    category: 'khusus',
    trimesters: [1, 2, 3],
    readMinutes: 4,
    featured: false,
    badge: 'Topik Khusus · Kembar',
    title: 'Kehamilan Kembar (Gemelli): Pemantauan, Nutrisi & Persiapan Lahir',
    subtitle:
      'Hal-hal khusus yang membedakan kehamilan kembar dari kehamilan tunggal agar Mama & kedua Si Kecil tetap sehat.',
    summary:
      'Kehamilan kembar adalah anugerah ganda yang membawa kebutuhan nutrisi lebih tinggi dan jadwal kontrol USG lebih rapat. Mengetahui jenis kembar (apakah berbagi 1 plasenta atau punya 2 plasenta sendiri) di Trimester 1 adalah informasi paling penting bagi dokter Sp.OG.',
    comparisonTable: {
      headers: ['Aspek', 'Kehamilan Tunggal', 'Kehamilan Kembar (Gemelli)'],
      rows: [
        ['Tambahan Kalori & Protein', '±300 kkal/hari (TM 2–3)', '±600 kkal/hari + protein, asam folat & zat besi lebih tinggi sesuai saran dokter'],
        ['Target Kenaikan BB (IMT Normal)', '11,5 – 16 kg', '16,8 – 24,5 kg (terutama penting naik baik di TM 1–2)'],
        ['Jadwal USG & Kontrol', 'Tiap 4 minggu → 2 minggu → 1 minggu', 'Lebih sering (terutama bila berbagi 1 plasenta / Monokorionik: bisa tiap 2 minggu sejak 16 mg)'],
        ['Waktu Lahir Umum', '39–40 minggu', 'Umumnya direncanakan/lahir lebih awal di 36–38 minggu (waspada tanda lahir prematur)'],
      ],
    },
    sections: [
      {
        heading: 'Mengenal Istilah Penting USG Kembar di TM 1',
        bullets: [
          '**Dikorionik-Diamniotik (DCDA):** Masing-masing bayi punya plasenta dan kantung ketuban sendiri — risiko paling rendah di antara jenis kembar.',
          '**Monokorionik-Diamniotik (MCDA):** Kedua bayi berbagi 1 plasenta tetapi beda kantung ketuban — perlu pemantauan USG rutin lebih ketat untuk memastikan pembagian aliran darah seimbang (mencegah TTTS).',
        ],
      },
      {
        heading: 'Persiapan Praktis Mama & Papa Kembar',
        bullets: [
          'Siapkan Tas Rumah Sakit lebih awal (sekitar minggu ke-30–32) dan pilih rumah sakit rujukan yang memiliki fasilitas perawatan bayi prematur (NICU) untuk berjaga-jaga.',
          'Kurangi aktivitas fisik berat sejak akhir TM 2 dan pelajari teknik menyusui tandem (*football hold*) bersama konselor laktasi sebelum HPL.',
        ],
      },
    ],
    whenToGoER:
      'Segera ke IGD bila muncul kontraksi teratur (≥4 kali/jam), nyeri punggung bawah berirama, tekanan kuat di panggul, atau flek/rembesan ketuban sebelum usia 37 minggu.',
    relatedAction: {
      label: 'Cek Faskes & RS dengan Fasilitas Lengkap',
      path: '/hospitals',
    },
    keywords: 'kehamilan kembar gemelli twins dcda mcda plasenta satu prematur nicu menyusui tandem',
  },
  {
    id: 'mengenal-vbac-normal-setelah-sc',
    category: 'khusus',
    trimesters: [1, 2, 3],
    readMinutes: 4,
    featured: false,
    badge: 'Topik Khusus · VBAC',
    title: 'Mengenal VBAC (Lahir Normal Setelah Caesar): Syarat Aman & Persiapan',
    subtitle:
      'Panduan jujur & berbasis medis bagi Mama yang pernah SC dan ingin berdiskusi soal peluang melahirkan normal.',
    summary:
      'VBAC (*Vaginal Birth After Cesarean*) atau TOLAC adalah upaya melahirkan normal setelah riwayat operasi Caesar sebelumnya. Banyak ibu berhasil menjalani VBAC dengan aman bila memenuhi syarat medis ketat, memiliki jarak kehamilan cukup, dan didampingi Sp.OG di rumah sakit siap operasi 24 jam.',
    comparisonTable: {
      headers: ['Faktor Evaluasi', 'Mendukung Peluang VBAC', 'Cenderung Disarankan SC Terencana'],
      rows: [
        ['Riwayat Sayatan Rahim', '1× bekas SC dengan sayatan melintang bawah (*low transverse*)', 'Sayatan klasik vertikal (bentuk T) atau riwayat operasi miom menembus rongga rahim'],
        ['Jarak Antar Kelahiran', '≥ 18–24 bulan sejak operasi SC sebelumnya', 'Jarak kehamilan sangat dekat (<18 bulan dari persalinan SC)'],
        ['Alasan SC Sebelumnya', 'Alasan tidak berulang (mis. sungsang, plasenta previa)', 'Panggul sempit absolut (CPD) yang sama'],
        ['Fasilitas Rumah Sakit', 'RS dengan ruang operasi, Sp.OG, dokter anestesi & bank darah siaga 24 jam', 'Faskes kecil tanpa fasilitas SC darurat segera'],
      ],
    },
    sections: [
      {
        heading: 'Hal Penting yang Perlu Dipersiapkan untuk Diskusi VBAC',
        bullets: [
          'Bawa **catatan medis/resume operasi SC sebelumnya** saat kontrol ke Sp.OG agar dokter mengetahui jenis sayatan rahim bagian dalam (bukan hanya melihat bekas luka di kulit perut!).',
          'Di Trimester 3, dokter biasanya menilai ketebalan segmen bawah rahim (SBR), taksiran berat janin, dan posisi kepala bayi.',
          'Kontraksi spontan alami lebih disukai pada VBAC karena penggunaan obat induksi tertentu dapat meningkatkan risiko robekan bekas jahitan rahim (*ruptur uteri*).',
        ],
      },
      {
        heading: 'Tetap Fleksibel Demi Keselamatan',
        bullets: [
          'Anggap VBAC sebagai "rencana A yang diikhtiarkan dengan terukur", sementara SC terencana adalah "rencana B yang sama hebat dan amannya" jika kondisi medis berubah.',
        ],
      },
    ],
    whenToGoER:
      'Jika Mama sedang merencanakan VBAC dan merasakan nyeri tajam menetap tepat di area bekas luka SC (tidak hilang saat jeda kontraksi), perdarahan segar, atau gerak janin melemah, segera ke IGD rumah sakit.',
    relatedAction: {
      label: 'Catat Pertanyaan di Rencana Persalinan',
      path: '/birth-plan',
    },
    keywords: 'vbac tolac lahir normal setelah caesar bekas sc jarak kehamilan sbr ruptur uteri',
  },
  {
    id: 'panduan-ibu-hamil-bekerja',
    category: 'khusus',
    trimesters: [1, 2, 3],
    readMinutes: 3,
    featured: false,
    badge: 'Topik Khusus · Bumil Bekerja',
    title: 'Panduan Ibu Hamil Bekerja: Energi, Ergonomi, Komuter & Hak Cuti',
    subtitle:
      'Strategi tetap produktif tanpa mengorbankan kesehatan Mama dan Si Kecil di kantor maupun saat WFH.',
    summary:
      'Mayoritas ibu dengan kehamilan sehat tetap dapat bekerja hingga menjelang HPL dengan penyesuaian ergonomis, jeda peregangan rutin, bekal bergizi, serta perencanaan cuti melahirkan dan transisi kerja yang tenang.',
    sections: [
      {
        heading: 'Ergonomi Kerja & Mengatur Energi Sepanjang Hari',
        bullets: [
          'Gunakan bantal penopang punggung bawah (*lumbar support*) dan sandaran kaki kecil di bawah meja agar kaki tidak menggantung (mengurangi kaki bengkak & sakit pinggang).',
          'Pasang pengingat berdiri & berjalan ringan 3–5 menit setiap 60–90 menit duduk untuk melancarkan aliran darah kaki.',
          'Siapkan "kotak darurat meja kerja": botol minum 1 liter, camilan tinggi protein/serat (kacang panggang, biskuit gandum, buah potong), serta cadangan suplemen harian.',
        ],
      },
      {
        heading: 'Komuter Aman & Menjaga Batas Tubuh',
        bullets: [
          'Jika naik transportasi umum (KRL/Trans/bus), kenakan pin/lencana ibu hamil agar mudah dikenali untuk mendapat kursi prioritas, dan pilih jam berangkat lebih awal bila memungkinkan.',
          'Hindari berdiri diam terlalu lama, paparan asap rokok/bahan kimia tajam, atau lembur kronis yang memangkas waktu tidur malam (<7 jam).',
        ],
      },
      {
        heading: 'Perencanaan Cuti Melahirkan & Kembali Bekerja (Menyusui)',
        bullets: [
          'Diskusikan rencana serah terima pekerjaan (*handover*) dan jadwal cuti dengan atasan/HR sejak awal Trimester 3 (minimal usia 28–30 minggu), sesuai ketentuan UU Ketenagakerjaan / UU KIA terbaru di tempat kerja Mama.',
          'Mulai cek ketersediaan ruang laktasi & kulkas penyimpanan ASI perah (ASIP) di kantor sebelum cuti agar transisi kembali bekerja lebih tenang.',
        ],
      },
    ],
    whenToGoER:
      'Minta izin istirahat atau segera ke dokter bila saat bekerja muncul kontraksi berulang yang tak mereda setelah duduk/minum, flek darah, pusing berputar, atau kaki bengkak hebat mendadak.',
    relatedAction: {
      label: 'Coba Peregangan Kursi di Yoga Prenatal',
      path: '/prenatal-yoga',
    },
    keywords: 'ibu hamil bekerja kantor wfh ergonomi komuter krl hak cuti melahirkan ruang laktasi asip',
  },
  {
    id: 'panduan-islami-kehamilan-fikih',
    category: 'khusus',
    trimesters: [1, 2, 3],
    readMinutes: 4,
    featured: true,
    badge: 'Topik Khusus · Islami',
    title: 'Panduan Islami Kehamilan: Keringanan Ibadah, Ketenangan Hati & Doa',
    subtitle:
      'Memahami rukhsah (keringanan) salat & puasa bagi ibu hamil, amalan penenang jiwa, dan adab menyambut buah hati.',
    summary:
      'Islam sangat memuliakan ibu hamil dan menghadirkan banyak keringanan (*rukhsah*) agar ibadah tetap terasa menenangkan, bukan memberatkan. Menjaga kesehatan raga, memperbanyak zikir lembut, dan melantunkan doa kebaikan untuk Si Kecil adalah bagian dari ikhtiar sekaligus ibadah bernilai pahala besar.',
    sections: [
      {
        heading: 'Keringanan (Rukhsah) Salat & Puasa untuk Ibu Hamil',
        bullets: [
          '**Salat saat mual berat, pusing, atau perut besar (TM 3):** Bila tidak kuat berdiri atau sujud sempurna karena pusing/nyeri panggul, diperbolehkan salat sambil duduk (di kursi atau matras) dengan rukuk dan sujud semampunya (membungkuk lebih rendah untuk sujud).',
          '**Puasa Ramadan:** Ibu hamil mendapat keringanan untuk tidak berpuasa apabila khawatir membahayakan diri sendiri atau janin (sesuai saran medis), lalu menggantinya di kemudian hari (*qadha* dan/atau *fidyah* sesuai mazhab/pendapat ulama yang diikuti).',
          '**Keputihan saat hamil:** Bila keluar cairan bening/putih terus-menerus, cukup bersihkan area intim dan berwudu setiap kali masuk waktu salat (seperti hukum *daimul hadats* bila keluar tanpa henti).',
        ],
      },
      {
        heading: 'Amalan Penenang Hati & Pendidikan Janin Sejak Dalam Rahim',
        bullets: [
          'Membaca Al-Qur’an dengan suara lembut (seperti QS. Maryam, QS. Luqman, QS. Yusuf, Al-Fatihah, Ayat Kursi, dan 3 Qul) — bukan sebagai ritual wajib tertentu, melainkan sebagai sarana ketenangan jiwa ibu yang getaran suaranya turut didengar Si Kecil.',
          'Memperbanyak doa Nabi Ibrahim (QS. Ash-Shaffat: 100 — *"Rabbi habli minash-shalihin"*) dan doa Nabi Zakariya (QS. Ali Imran: 38) serta doa *Rabbana hablana min azwajina wa dzurriyatina qurrata a’yun* (QS. Al-Furqan: 74).',
          'Menjelang persalinan, perbanyak istighfar, tasbih, dan doa Nabi Yunus (*Laa ilaaha illa anta subhanaka inni kuntu minazh-zhalimin*) untuk mengiringi tarikan napas saat kontraksi.',
        ],
      },
      {
        heading: 'Sunnah Indah Saat Si Kecil Lahir',
        bullets: [
          'Mengucap syukur & tahmid, mendoakan keberkahan untuk bayi, memberi nama yang baik dan bermakna indah, melakukan tahnik ringan sesuai adab aman medis (konsultasikan dengan dokter anak bila ragu soal madu/kurma untuk bayi baru lahir), serta aqiqah di hari ke-7 bila mampu.',
        ],
      },
    ],
    whenToGoER:
      'Ikhtiar doa dan tawakal selalu berjalan beriringan dengan ikhtiar medis: jangan pernah menunda pemeriksaan dokter atau IGD saat muncul tanda bahaya kehamilan.',
    relatedAction: {
      label: 'Buka Bumil Islami, Doa & Murottal',
      path: '/islamic-companion',
    },
    keywords: 'islami fikih ibu hamil rukhsah salat duduk puasa qadha fidyah doa hamil surah maryam luqman yusuf aqiqah',
  },
];
