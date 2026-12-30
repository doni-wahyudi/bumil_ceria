/**
 * Dedicated Knowledge Articles for Ayah (Papa Siaga) & Bayi (Si Kecil) — 8 Articles
 * References: IDAI, Buku KIA Kemenkes RI, WHO, ACOG, & Paternal Mental Health Guidelines.
 */

export const FAMILY_EXTRA_ARTICLES = [
  // =========================================================================
  // ARTIKEL UNTUK AYAH / PAPA (4 Artikel Baru -> Total 5 Artikel Kategori 'ayah')
  // =========================================================================
  {
    id: 'kesiapan-mental-calon-ayah',
    category: 'ayah',
    trimesters: [1, 2, 3],
    readMinutes: 3,
    featured: true,
    badge: 'Khusus Ayah',
    title: 'Kesiapan Mental Calon Ayah: Cemas, Kelelahan & Baby Blues pada Papa',
    subtitle:
      'Bukan hanya Mama yang beradaptasi secara emosional — sekitar 1 dari 10 ayah baru juga mengalami kecemasan atau depresi pascapersalinan.',
    summary:
      'Menjadi ayah adalah perubahan peran besar yang sering memicu perasaan campur aduk: bahagia, gugup, takut gagal finansial, atau bingung harus berbuat apa. Mengakui perasaan ini bukan tanda lemah, melainkan langkah awal agar Papa tetap sehat dan hadir penuh untuk Mama & Si Kecil.',
    comparisonTable: {
      headers: ['Tanda pada Ayah', 'Adaptasi Wajar', 'Perlu Bantuan Profesional'],
      rows: [
        ['Suasana Hati', 'Sesekali cemas atau tegang jelang HPL', 'Sedih, hampa, atau mudah marah hampir setiap hari > 2 minggu'],
        ['Tidur & Energi', 'Lelah karena ikut begadang, membaik saat sempat istirahat', 'Sulit tidur bahkan saat bayi sedang tertidur tenang; lelah ekstrem'],
        ['Hubungan Keluarga', 'Sesekali bingung cara menenangkan bayi', 'Menarik diri dari Mama & bayi, merasa tidak berguna, atau kewalahan terus-menerus'],
      ],
    },
    sections: [
      {
        heading: 'Langkah Praktis Menjaga Kesehatan Mental Papa',
        bullets: [
          'Ngobrol jujur dengan Mama minimal 10–15 menit sehari tentang kekhawatiran masing-masing tanpa saling menyalahkan.',
          'Ambil peran kecil yang nyata sejak hamil (menemani USG, menyiapkan tas RS, merakit boks bayi) — rasa siap secara praktis langsung menurunkan kecemasan.',
          'Jangan memendam stres sendirian: bercerita pada saudara, teman sesama ayah baru, atau berkonsultasi dengan psikolog adalah bentuk tanggung jawab untuk keluarga.',
          'Saat bayi sudah lahir, buat **sistem giliran tidur (*shift*)** dengan Mama agar masing-masing tetap mendapat waktu tidur sambung minimal 4 jam.',
        ],
      },
    ],
    whenToGoER:
      'Segera cari bantuan psikolog/dokter atau layanan dukungan krisis bila rasa putus asa, amarah tak terkendali, atau kelelahan mental membuat Papa sulit menjalankan aktivitas harian maupun merawat keluarga.',
    relatedAction: {
      label: 'Buka Jurnal & Misi Papa di Beranda',
      path: '/',
    },
    keywords: 'ayah papa mental cemas depresi pascapersalinan baby blues suami siap jadi ayah',
  },
  {
    id: 'komunikasi-emosional-suami',
    category: 'ayah',
    trimesters: [1, 2, 3],
    readMinutes: 3,
    featured: false,
    badge: 'Tips Suami Siaga',
    title: 'Komunikasi & Dukungan Emosional Suami saat Hormon Mama Naik-Turun',
    subtitle:
      'Kalimat sederhana yang menenangkan hati ibu hamil vs kalimat yang sebaiknya dihindari di masa sensitif.',
    summary:
      'Lonjakan estrogen dan progesteron dipadukan dengan rasa pegal, mual, dan kurang tidur membuat emosi ibu hamil wajar lebih peka. Kunci pendampingan yang paling terasa oleh Mama bukanlah solusi instan, melainkan validasi bahwa Mama didengar dan tidak berjuang sendirian.',
    comparisonTable: {
      headers: ['Situasi', 'Hindari Mengatakan', 'Lebih Baik Katakan'],
      rows: [
        ['Mama mengeluh mual/lelah', '"Kok baru segitu sudah capek?"', '"Pasti berat banget ya hari ini, Ma. Mau istirahat dulu? Biar aku yang bereskan."'],
        ['Mama cemas soal lahiran', '"Udah jangan dipikirin, santai aja."', '"Wajar kok kalau deg-degan. Aku temani terus ya, besok kita tanya bareng ke dokter."'],
        ['Mama menangis tiba-tiba', '"Kenapa sih nangis terus, sensitif banget?"', '"Aku peluk dulu ya, nggak apa-apa kalau mau nangis. Aku di sini."'],
        ['Tantangan ASI / nifas', '"Kok ASI-nya sedikit? Orang lain langsung banyak."', '"Mama sudah hebat banget berjuang buat Si Kecil. Pelan-pelan ya, kita coba cari bantuan konselor laktasi bareng."'],
      ],
    },
    sections: [
      {
        heading: 'Kebiasaan Kecil yang Membuat Mama Merasa Sangat Dicintai',
        bullets: [
          'Tanyakan satu pertanyaan spesifik setiap sore: *"Hari ini bagian tubuh mana yang paling pegal, Ma?"* lalu pijat lembut bahu atau betisnya 5 menit.',
          'Proaktif mengingat jadwal kontrol, vitamin, dan persediaan air minum tanpa harus menunggu Mama meminta.',
          'Pasang badan dengan santun saat ada komentar dari keluarga/tamu yang membuat Mama tidak nyaman tentang berat badan, jenis kelamin bayi, atau pilihan metode melahirkan.',
        ],
      },
    ],
    whenToGoER:
      'Jika perubahan suasana hati Mama disertai tangisan tak berhenti >2 minggu, sulit makan/tidur parah, atau pikiran melukai diri, segera dampingi Mama berkonsultasi ke dokter atau psikolog.',
    relatedAction: {
      label: 'Lihat Checklist Tugas Papa',
      path: '/checklist',
    },
    keywords: 'komunikasi suami istri emosi hormon ibu hamil validasi dukungan ayah papa siaga',
  },
  {
    id: 'keuangan-dana-lahiran-bayi',
    category: 'ayah',
    trimesters: [1, 2, 3],
    readMinutes: 4,
    featured: false,
    badge: 'Finansial Keluarga',
    title: 'Perencanaan Keuangan Calon Ayah: Dana Lahiran, Darurat & Pos Bayi',
    subtitle:
      'Cara menata pos tabungan kehamilan tanpa panik agar seluruh biaya persalinan hingga 3 bulan pertama bayi aman terkendali.',
    summary:
      'Kesiapan finansial memberi rasa aman luar biasa bagi Mama dan Papa. Membagi biaya ke 4 pos sederhana — biaya medis/persalinan, dana cadangan tak terduga (SC/NICU), kebutuhan esensial bayi baru lahir, serta pos bulanan rutin — jauh lebih ringan bila dicicil sejak Trimester 1 atau 2.',
    comparisonTable: {
      headers: ['Pos Keuangan', 'Fokus Pengeluaran', 'Tips Penghematan Cerdas'],
      rows: [
        ['1. Biaya Persalinan', 'Kontrol rutin, USG, tes lab, biaya normal/SC', 'Aktifkan & pastikan BPJS Kesehatan tanpa tunggakan sejak dini; cek cakupan asuransi kantor bila ada'],
        ['2. Dana Cadangan Medis', 'Selisih naik kelas, SC darurat, obat luar paket, rawat bayi', 'Siapkan terpisah di rekening mudah cair (setara 25–30% estimasi biaya lahiran atau 1–2 bulan gaji)'],
        ['3. Belanja Newborn', 'Pakaian katun, bedong, popok awal, perlengkapan mandi', 'Utamakan daftar "Wajib Beli" dulu; hindari membeli baju ukuran NB terlalu banyak karena bayi cepat tumbuh'],
        ['4. Pos Bulanan Bayi', 'Popok, imunisasi, kontrol tumbuh kembang, sabun/tisu', 'Sisihkan pos rutin sejak hamil agar arus kas keluarga tidak kaget saat Si Kecil lahir'],
      ],
    },
    sections: [
      {
        heading: 'Checklist Administrasi Keuangan Papa Sebelum Minggu 35',
        bullets: [
          'Konfirmasi ke bagian administrasi RS pilihan apakah menerima BPJS/asuransi, estimasi deposit tunai, serta rincian paket normal vs SC/ERACS.',
          'Pastikan kartu ATM/mobile banking dan dokumen identitas (KTP, KK, kartu BPJS/asuransi) berada dalam satu map siap angkut bersama Tas Rumah Sakit.',
          'Hitung dan catat target tabungan bulanan menggunakan **Simulasi Biaya & Budget** di aplikasi ini agar Mama & Papa punya angka yang jelas.',
        ],
      },
    ],
    whenToGoER:
      'Bila terjadi keadaan darurat medis sebelum tabungan terkumpul penuh, ingat bahwa IGD rumah sakit rekanan BPJS wajib menangani kondisi gawat darurat ibu dan bayi tanpa menunggu surat rujukan.',
    relatedAction: {
      label: 'Buka Simulasi Biaya & Budget Lahiran',
      path: '/cost-simulator',
    },
    keywords: 'keuangan dana lahiran tabungan bayi bpjs anggaran biaya melahirkan sc nicu belanja newborn ayah',
  },
  {
    id: 'bonding-ayah-bayi-pijat-oksitosin',
    category: 'ayah',
    trimesters: [2, 3],
    readMinutes: 3,
    featured: false,
    badge: 'Bonding & Praktik',
    title: 'Bonding Ayah-Bayi (Skin-to-Skin) & Panduan Pijat Oksitosin Mama',
    subtitle:
      'Dua aksi sederhana yang hanya butuh tangan hangat Papa untuk menenangkan detak jantung bayi dan melancarkan ASI Mama.',
    summary:
      'Bonding ayah dan bayi bisa dimulai bahkan sebelum Si Kecil lahir lewat suara rendah Papa yang menenangkan. Setelah lahir, pelukan *skin-to-skin* bersama Papa menstabilkan suhu dan napas bayi, sementara pijat oksitosin dari Papa terbukti membantu refleks keluarnya ASI Mama.',
    sections: [
      {
        heading: 'Cara Melakukan Pijat Oksitosin untuk Mama (5 Menit)',
        bullets: [
          'Minta Mama duduk santai menghadap meja sambil bersandar ke bantal dengan posisi bahu dan punggung atas rileks (setelah melahirkan / di rumah).',
          'Kepalkan kedua tangan Papa dengan ibu jari menghadap ke depan; tekan lembut dan putar melingkar kecil di **kiri-kanan tulang belakang** mulai dari pangkal leher turun hingga sejajar tulang belikat.',
          'Ulangi perlahan selama 3–5 menit dengan penuh kasih sayang sambil mengucap kalimat positif atau doa — sensasi hangat ini memicu hormon oksitosin agar ASI lebih lancar.',
        ],
      },
      {
        heading: 'Manfaat Skin-to-Skin Ayah & Bayi (Kangaroo Care)',
        bullets: [
          'Setelah IMD bersama Mama (atau bila Mama sedang pemulihan operasi SC), Papa dapat memeluk Si Kecil tanpa baju di atas dada telanjang Papa, lalu tutup punggung bayi dengan selimut tipis hangat.',
          'Sentuhan dada Papa membantu menjaga suhu tubuh bayi stabil, menurunkan stres/tangisan, serta membangun ikatan batin yang kuat antara ayah dan anak sejak jam pertama.',
          'Luangkan juga waktu tiap hari untuk menyendawakan bayi, mengganti popok, dan mengajak Si Kecil bicara sambil menatap matanya.',
        ],
      },
    ],
    whenToGoER:
      'Saat melakukan *skin-to-skin*, pastikan posisi kepala bayi miring dengan hidung dan mulut bebas terbuka (tidak tertutup dada atau selimut) dan Papa dalam keadaan sadar terjaga (jangan sampai tertidur lelap).',
    relatedAction: {
      label: 'Buka Pengingat Bicara dengan Si Kecil',
      path: '/activities',
    },
    keywords: 'bonding ayah bayi skin to skin kangaroo care pijat oksitosin asi ayah baru papa siaga',
  },

  // =========================================================================
  // ARTIKEL UNTUK BAYI / SI KECIL (4 Artikel Baru -> Total 5 Artikel Kategori 'bayi')
  // =========================================================================
  {
    id: 'panca-indera-stimulasi-janin',
    category: 'bayi',
    trimesters: [1, 2, 3],
    readMinutes: 3,
    featured: true,
    badge: 'Tumbuh Kembang Janin',
    title: 'Perkembangan Panca Indera Janin & Stimulasi Lembut Sejak dalam Rahim',
    subtitle:
      'Kapan Si Kecil mulai bisa mendengar suara Mama & Papa, merasakan manis ketuban, hingga mengenali cahaya?',
    summary:
      'Di dalam rahim yang hangat, Si Kecil tidak hanya tidur — panca inderanya bertumbuh bertahap sejak Trimester 1 hingga siap menyambut dunia di Trimester 3. Stimulasi sederhana seperti mengobrol, melantunkan murottal/shalawat, dan usapan lembut di perut sudah sangat berarti bagi perkembangan otaknya.',
    comparisonTable: {
      headers: ['Indera Janin', 'Usia Mulai Aktif', 'Stimulasi Lembut di Rumah'],
      rows: [
        ['Peraba (Sentuhan)', '± 8–12 minggu (peka penuh TM 2)', 'Usap perut perlahan saat santai, terutama setelah makan atau sebelum tidur'],
        ['Perasa (Pengecap)', '± 13–15 minggu', 'Pola makan Mama yang beragam mengenalkan cita rasa alami lewat air ketuban'],
        ['Pendengaran', '± 18–24 minggu', 'Ajak ngobrol, bacakan cerita/doa, dengarkan murottal atau musik lembut volume wajar'],
        ['Penciuman', '± 24–28 minggu', 'Aroma khas tubuh Mama kelak membantu bayi mengenali payudara saat IMD'],
        ['Penglihatan', '± 26–28 minggu (kelopak membuka)', 'Cukup cahaya matahari pagi alami saat berjemur ringan; tak perlu senter dekat perut'],
      ],
    },
    sections: [
      {
        heading: 'Mengapa Suara Papa & Mama Begitu Dikenal Si Kecil?',
        bullets: [
          'Suara Mama terdengar paling jelas karena merambat langsung lewat getaran tubuh. Namun suara bernada rendah seperti suara **Papa** juga sangat mudah menembus dinding perut dan air ketuban.',
          'Banyak penelitian menunjukkan bayi baru lahir lebih cepat tenang saat mendengar kembali suara ayah, ibu, atau lantunan bacaan/lagu lembut yang rutin didengarnya semasa hamil.',
          'Hindari menempelkan speaker/earphone langsung ke kulit perut dengan volume keras karena suara di dalam rahim justru bergaung lebih besar.',
        ],
      },
    ],
    whenToGoER:
      'Nikmati stimulasi saat jam aktif Si Kecil (umumnya malam hari atau usai makan); segera periksa ke dokter bila gerakan responsif bayi mendadak jauh berkurang (<10 gerakan dalam 2 jam).',
    relatedAction: {
      label: 'Pantau Gerakan & Suara di Tab Si Kecil',
      path: '/labor-tools',
    },
    keywords: 'panca indera janin pendengaran stimulasi otak suara ayah murottal perkembangan bayi dalam rahim',
  },
  {
    id: 'jadwal-imunisasi-dasar-idai',
    category: 'bayi',
    trimesters: [3],
    readMinutes: 4,
    featured: true,
    badge: 'Panduan IDAI 0–12 Bln',
    title: 'Jadwal Imunisasi Dasar Lengkap Bayi 0–12 Bulan (Standar IDAI)',
    subtitle:
      'Daftar vaksin wajib & penting di tahun pertama kehidupan Si Kecil agar Mama & Papa siap mencatat di Buku KIA.',
    summary:
      'Imunisasi melindungi bayi baru lahir yang daya tahan tubuhnya masih sangat rentan dari penyakit berat seperti TBC berat, hepatitis B, polio, difteri, pertusis, campak, dan pneumonia. Sebagian besar vaksin dasar tersedia gratis di Posyandu/Puskesmas.',
    comparisonTable: {
      headers: ['Usia Bayi', 'Vaksin Utama (IDAI / Kemenkes)', 'Catatan Singkat'],
      rows: [
        ['Saat Lahir (<24 jam)', 'Hepatitis B-0 (HB-0)', 'Diberikan segera bersama suntikan Vitamin K1 & salep mata'],
        ['0–1 Bulan', 'BCG & Polio Tetes (OPV 1)', 'BCG mencegah TBC berat; bekas benjolan kecil di lengan adalah reaksi wajar'],
        ['2 Bulan', 'DPT-HB-Hib 1, Polio 2, PCV 1, Rotavirus 1', 'Pentavalent melindungi 5 penyakit; PCV mencegah radang paru; Rotavirus cegah diare berat'],
        ['3 Bulan', 'DPT-HB-Hib 2, Polio 3, PCV 2, Rotavirus 2', 'Lanjutan dosis kedua sesuai jadwal Posyandu/DSA'],
        ['4 Bulan', 'DPT-HB-Hib 3, Polio 4 + IPV 1, Rotavirus 3', 'IPV adalah polio suntik untuk perlindungan ganda'],
        ['9 Bulan', 'Campak-Rubella (MR 1) & IPV 2', 'Mencegah komplikasi campak & rubella'],
        ['10–12 Bulan', 'JE (daerah endemis) / PCV 3', 'Tanyakan jadwal booster & vaksin tambahan ke dokter anak'],
      ],
    },
    sections: [
      {
        heading: 'Cara Tenang Menghadapi Reaksi Ringan (KIPI) Usai Imunisasi',
        bullets: [
          'Demam ringan, rewel, atau sedikit bengkak/hangat di bekas suntikan selama 1–2 hari adalah tanda sistem imun Si Kecil sedang belajar bekerja.',
          'Berikan ASI lebih sering (untuk hidrasi & efek pereda nyeri alami), kenakan baju tipis nyaman, lakukan *skin-to-skin*, dan kompres hangat/sejuk lembut di lokasi suntikan.',
          'Tanyakan terlebih dahulu dosis obat penurun panas (parasetamol tetes) sesuai **berat badan bayi** kepada dokter/bidan sebelum pulang dari faskes.',
        ],
      },
    ],
    whenToGoER:
      'Segera ke dokter/IGD bila pascaimunisasi bayi demam tinggi >39°C, menangis melengking tak henti >3 jam, kejang, sesak napas, bibir/wajah bengkak (alergi berat), atau sangat lemas sulit dibangunkan.',
    relatedAction: {
      label: 'Cek Checklist Imunisasi di Mode Nifas',
      path: '/postpartum',
    },
    keywords: 'jadwal imunisasi bayi idai vaksin hb0 bcg polio dpt pcv rotavirus mr campak kipi demam',
  },
  {
    id: 'tangisan-kolik-bahasa-bayi',
    category: 'bayi',
    trimesters: [3],
    readMinutes: 4,
    featured: false,
    badge: 'Panduan Newborn',
    title: 'Mengenal Tangisan, Isyarat Lapar & Cara Tenangkan Kolik Bayi',
    subtitle:
      'Membaca bahasa tubuh bayi sebelum menangis kencang dan teknik "5S" lembut saat Si Kecil rewel.',
    summary:
      'Menangis adalah **tanda akhir** bayi meminta tolong — sebelumnya ia selalu memberi isyarat halus seperti menoleh mencari puting atau mengisap jari. Mengenali isyarat awal ini membuat Mama & Papa lebih cepat menenangkan Si Kecil sebelum ia kewalahan.',
    comparisonTable: {
      headers: ['Isyarat / Tangisan', 'Kemungkinan Kebutuhan', 'Respon Pertama'],
      rows: [
        ['Menoleh cari puting (*rooting*), mengisap tangan, mengecap bibir', 'Tanda awal lapar (sebelum nangis)', 'Langsung tawarkan menyusu dengan tenang'],
        ['Menguap, mengucek mata, tatapan kosong/palingkan wajah', 'Mulai mengantuk / overstimulasi', 'Redupkan lampu, kurangi suara, gendong ayun lembut'],
        ['Meringis, menarik lutut ke perut, perut agak kembung', 'Gas / ingin sendawa atau kolik', 'Sendawakan tegak, pijat *I Love You* / gerakan kaki kayuh sepeda'],
        ['Rewel gelisah sambil menendang kaki', 'Popok basah/BAB atau kepanasan/kedinginan', 'Cek popok dan raba tengkuk belakang leher (suhu ideal tidak berkeringat/dingin)'],
      ],
    },
    sections: [
      {
        heading: 'Mengenal Kolik & Metode "5S" untuk Menenangkan Bayi',
        bullets: [
          'Kolik umum terjadi di usia 2 minggu–3 bulan: bayi menangis keras ≥3 jam/hari, sering menjelang sore/malam, meski popok kering dan sudah kenyang. Ini fase sementara dan tidak berarti ASI Mama kurang.',
          '**5S dari dr. Harvey Karp:** *Swaddle* (bedong nyaman kaki tetap bisa bergerak bebas), *Side/Stomach* (miring di lengan Papa/Mama saat bangun — jangan untuk tidur!), *Shush* (suara "ssshh" lembut meniru suara rahim), *Swing* (ayunan kecil ritmis), dan *Suck* (menyusu).',
          '**Peringatan Keamanan Utama:** Bila orang tua sangat lelah dan bayi tak berhenti menangis, **jangan pernah mengguncang tubuh bayi** (*Shaken Baby Syndrome* sangat berbahaya). Letakkan bayi dengan aman terlentang di boksnya, tarik napas 5 menit, lalu minta pasangan bergantian menggendong.',
        ],
      },
    ],
    whenToGoER:
      'Segera ke dokter/IGD bila tangisan bayi terdengar sangat lemah atau melengking tak biasa, disertai demam ≥38°C (usia <3 bulan), muntah hijau/menyemprot, BAB berdarah, perut keras tegang, atau menolak menyusu.',
    relatedAction: {
      label: 'Catat Pola Menyusu & Tidur Bayi',
      path: '/postpartum',
    },
    keywords: 'tangisan bayi isyarat lapar rooting kolik gas sendawa 5s shaken baby syndrome rewel malam',
  },
  {
    id: 'mandi-pijat-tummy-time-bayi',
    category: 'bayi',
    trimesters: [3],
    readMinutes: 3,
    featured: false,
    badge: 'Perawatan & Motorik',
    title: 'Memandikan Bayi, Pijat Lembut & Stimulasi Tummy Time (0–3 Bulan)',
    subtitle:
      'Tips mandi aman saat tali pusat belum puput, urutan pijat rileks sebelum tidur, dan cara memulai tummy time.',
    summary:
      'Bayi baru lahir tidak perlu mandi lama atau memakai banyak produk berparfum. Cukup mandi air hangat kuku 2–3 kali seminggu atau lap waslap hangat di hari awal, lalu tambah stimulasi *tummy time* singkat setiap hari saat Si Kecil bangun agar otot leher dan punggungnya kuat.',
    comparisonTable: {
      headers: ['Usia Bayi', 'Durasi Tummy Time', 'Fokus Stimulasi'],
      rows: [
        ['0–4 Minggu', '1–2 menit, 2–3×/hari', 'Tengkurap santai di atas dada Mama/Papa (*chest-to-chest*)'],
        ['1–2 Bulan', '3–5 menit, beberapa kali/hari', 'Di atas playmat datar dengan kartu kontras hitam-putih / wajah Mama'],
        ['2–3 Bulan', '10–15 menit total/hari (bertahap)', 'Panggil lembut dari kiri-kanan agar bayi belajar mengangkat dada & menoleh'],
      ],
    },
    sections: [
      {
        heading: 'Langkah Aman Memandikan Bayi Baru Lahir',
        bullets: [
          'Cek suhu air hangat kuku (±37°C) dengan siku bagian dalam atau punggung pergelangan tangan — terasa hangat nyaman, tidak panas.',
          'Selama **tali pusat belum puput**, cukup seka lembut tubuh bayi menggunakan waslap basah (*sponge bath*) dan segera keringkan area lipatan leher, ketiak, selangkangan, serta tali pusat.',
          'Siapkan semua perlengkapan (handuk, popok, baju, salep ruam) **dalam jangkauan satu tangan** sebelum mulai mandi, dan jangan pernah meninggalkan bayi sedetik pun di bak mandi.',
        ],
      },
      {
        heading: 'Tips Pijat Bayi Lembut Sebelum Tidur Malam',
        bullets: [
          'Gunakan sedikit *baby oil* / lotion lembut bebas parfum di ruangan hangat. Lakukan usapan pelan dari dada, perut searah jarum jam (*I Love You* untuk membantu gas), tangan, hingga kaki.',
          'Hindari memijat saat bayi baru selesai menyusu (tunggu 30–45 menit), sedang demam, atau tampak mengantuk rewel.',
        ],
      },
    ],
    whenToGoER:
      'Hentikan aktivitas dan periksa dokter bila kulit bayi muncul ruam merah meluas/melepuh, tali pusat tampak merah/bernanah/berbau, atau suhu tubuh bayi di bawah 36,5°C / di atas 38°C.',
    relatedAction: {
      label: 'Lihat Checklist Belanja Mandi & Bayi',
      path: '/newborn-shopping',
    },
    keywords: 'memandikan bayi baru lahir suhu air sponge bath pijat bayi i love you tummy time motorik 0-3 bulan',
  },
];
