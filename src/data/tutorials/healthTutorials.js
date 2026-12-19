const USG_FAQ = [
  { q: 'Apakah API Key saya aman?', a: 'API Key disimpan di perangkat Mama saja dan tidak dikirim ke server Sahabat Bumil. Foto USG dikirim ke penyedia AI yang Mama pilih untuk dibaca.' },
  { q: 'Tidak punya API Key, bagaimana?', a: 'Pakai "Catat Manual" dan isi angka dari printout USG. Semua isian biometri bersifat opsional kecuali tanggal dan usia janin.' },
  { q: 'Angka dari AI kurang tepat, apa yang harus dilakukan?', a: 'Ubah langsung di formulir verifikasi sebelum menyimpan. Bila TBJ kosong tapi AC dan FL ada, tombol "Hitung TBJ Otomatis (Rumus Hadlock)" bisa membantu.' },
  { q: 'Apakah kurva dan proyeksi berat lahir itu diagnosis?', a: 'Bukan. Itu perkiraan dari data yang Mama isi dan punya margin selisih. Bahas hasilnya dengan dokter kandungan.' },
];

const MATERNAL_FAQ = [
  { q: 'Data tersimpan di mana?', a: 'Di perangkat ini. Bila Mama login, data bisa dikirim ke cloud lewat "Unggah ke Cloud" di halaman Profil.' },
  { q: 'Kenapa grafik berat badan belum muncul?', a: 'Grafik butuh tinggi badan dan berat sebelum hamil. Ketuk "Atur IMT" atau "Atur Tinggi & BB Pra-Hamil" untuk mengisinya.' },
  { q: 'Apakah label tensi, Hb, atau LiLA itu diagnosis?', a: 'Bukan. Label memakai acuan umum Buku KIA sebagai pengingat. Kalau muncul peringatan, tombol "Tambahkan ke Tanya Dokter" membantu Mama membawanya ke bidan atau dokter.' },
  { q: 'Bagaimana menghapus catatan yang salah input?', a: 'Ketuk ikon tempat sampah di kartu catatan lalu konfirmasi. Belum ada tombol ubah, jadi catat ulang dengan angka yang benar.' },
];

const DOCTOR_GENERAL_FAQ = [
  { q: 'Data saya tersimpan di mana?', a: 'Catatan disimpan di perangkat ini. Kalau Mama masuk dengan akun, data bisa dikirim ke cloud lewat tombol "Unggah ke Cloud" di halaman Profil.' },
  { q: 'Bagaimana menghapus catatan?', a: 'Ketuk ikon tempat sampah di kartu catatan USG, kondisi ibu, atau pertanyaan. Catatan USG dan kondisi ibu akan meminta konfirmasi dulu.' },
  { q: 'Apakah label seperti "Normal" atau peringatan itu diagnosis?', a: 'Bukan. Label hanya acuan dari angka yang Mama isi. Keputusan tetap ada pada dokter atau bidan.' },
  { q: 'Bisakah catatan yang sudah disimpan diubah?', a: 'Belum ada tombol ubah. Hapus catatan lama lalu catat ulang dengan angka yang benar.' },
];

const SUPPLEMENTS_FAQ = [
  { q: 'Perlu API Key untuk scan komposisi?', a: 'Ya, scan foto memakai API Key AI yang sama dengan fitur USG. Ketuk ikon gerigi lalu "Simpan API Key". Tanpa key, pakai "Input Manual" atau tombol tambah cepat produk umum.' },
  { q: 'Apakah notifikasi pasti berbunyi?', a: 'Tombol "Izinkan Notifikasi" mengaktifkan pengingat saat aplikasi terbuka atau di latar belakang. Saat aplikasi tertutup penuh, alarm sistem belum bisa berbunyi.' },
  { q: 'Bagaimana mematikan atau menghapus pengingat?', a: 'Ketuk ikon lonceng coret untuk mematikan suplemen bawaan, atau ikon tempat sampah untuk menghapus pengingat buatan sendiri. Stok dihapus lewat ikon tempat sampah di tab "Stok".' },
  { q: 'Apakah hasil kecukupan nutrisi itu anjuran dosis?', a: 'Bukan. Itu hitungan dari angka label sebagai acuan. Dosis tetap mengikuti arahan dokter atau bidan.' },
];

export const HEALTH_TUTORIALS = {
  'doctor-notes': {
    title: 'Catatan Medis & USG',
    intro: 'Tempat menyimpan hasil USG, tensi, berat badan, dan daftar pertanyaan untuk dokter dalam satu halaman.',
    steps: [
      {
        target: '.dn-tab-toggle',
        title: 'Empat tab medis utama',
        body: 'Berpindah cepat antara "USG Janin", "Kondisi Ibu", "Kamus & Mitigasi", dan daftar "Tanya Dokter" lewat bar ini.',
      },
      {
        target: '.dn-action-bar',
        title: 'Scan AI atau catat manual',
        body: 'Gunakan tombol aksi ini untuk memindai foto printout USG dengan AI atau memasukkan angka kontrol secara manual.',
      },
      {
        target: '.dn-quick-glance',
        title: 'Ringkasan hasil USG terakhir',
        body: 'Angka terakhir dari pemeriksaan USG (TBJ, DJJ, AFI, plasenta) tampil ringkas di kartu ini.',
      },
      {
        target: '.dn-tab-toggle button:nth-child(2)',
        title: 'Tab Kondisi Ibu (Tensi & IMT)',
        body: 'Pindah ke tab ini untuk mencatat berat badan, grafik IMT, tensi, LiLA, Hb, dan gula darah Mama.',
      },
      {
        target: '.dn-tab-toggle button:nth-child(4)',
        title: 'Tab Tanya Dokter',
        body: 'Simpan pertanyaan penting sebelum kontrol agar tidak lupa saat berada di ruang dokter.',
      },
    ],
    faq: DOCTOR_GENERAL_FAQ,
  },
  'usg-tracker': {
    title: 'Pelacak USG Janin',
    intro: 'Simpan hasil USG janin, baca foto USG dengan AI, dan lihat kurva taksiran berat janin (TBJ).',
    steps: [
      {
        target: '.dn-tab-toggle button:nth-child(1)',
        title: 'Sedang di tab USG Janin',
        body: 'Tab ini khusus merekam hasil pemeriksaan USG dan memantau pertumbuhan biometri Si Kecil.',
      },
      {
        target: '.dn-action-bar button:first-child',
        title: 'Scan foto USG dengan AI',
        body: 'Ketuk "Scan Foto USG (AI)" untuk membaca otomatis CRL, BPD, HC, AC, FL, DJJ, AFI, dan TBJ dari foto lembar USG.',
      },
      {
        target: '.dn-action-bar button:last-child',
        title: 'Atau catat manual',
        body: 'Tidak memakai AI Key? Ketuk "Catat Manual" untuk mengetik tanggal, usia janin, dan angka biometri dari printout USG.',
      },
      {
        target: '.dn-quick-glance',
        title: 'Ringkasan hasil USG terakhir',
        body: 'Setelah ada catatan USG, ringkasan angka terbaru dan indikator normalnya tampil langsung di kartu ini.',
      },
    ],
    faq: USG_FAQ,
  },
  'maternal-vitals': {
    title: 'Kondisi Ibu (Tensi & IMT)',
    intro: 'Catat tensi, berat badan, LiLA, Hb, dan gula darah Mama, lalu pantau grafik kenaikan berat badan.',
    steps: [
      {
        target: '.wgc-settings-btn',
        title: 'Atur tinggi & BB pra-hamil',
        body: 'Isi tinggi badan dan berat sebelum hamil lewat "Atur IMT" agar zona target kenaikan berat aktif sesuai standar IOM.',
      },
      {
        target: '.wgc-add-weight-btn',
        title: 'Catat berat badan berkala',
        body: 'Ketuk "Catat Berat Badan" tiap menimbang untuk memasukkan berat terbaru sesuai tanggal dan minggu kehamilan.',
      },
      {
        target: '.wgc-container',
        title: 'Grafik kenaikan berat badan',
        body: 'Membandingkan garis kenaikan berat Mama terhadap Zona Ideal sesuai kategori IMT sebelum hamil.',
      },
      {
        target: '.dn-action-bar button:last-child',
        title: 'Catat tensi & lab Buku KIA',
        body: 'Masukkan tekanan darah (sistolik/diastolik), LiLA, Hb, dan gula darah setiap selesai kontrol bidan atau dokter.',
      },
      {
        target: '.dn-quick-glance',
        title: 'Status kesehatan terakhir Mama',
        body: 'Merangkum tensi, Hb, LiLA, dan berat terakhir beserta penanda bila ada angka yang perlu ditanyakan ke dokter.',
      },
    ],
    faq: MATERNAL_FAQ,
  },
  'doctor-notes:guide': {
    title: 'Kamus & Mitigasi Medis',
    intro: 'Pelajari arti istilah di lembar USG dan hasil lab Buku KIA beserta saran mitigasinya.',
    steps: [
      {
        target: '.dn-tab-toggle button:nth-child(3)',
        title: 'Sedang di tab Kamus & Mitigasi',
        body: 'Di sini Mama dan Papa bisa memahami istilah medis tanpa bingung saat membaca printout USG.',
      },
      {
        target: '.dn-emergency-banner',
        title: 'Sinyal segera periksa ke IGD',
        body: 'Rambu darurat kehamilan beserta pintasan langsung ke daftar IGD RSIA terdekat.',
      },
      {
        target: '.dn-search-wrap',
        title: 'Cari istilah USG atau lab',
        body: 'Ketik singkatan seperti CRL, BPD, AC, AFI, DJJ, atau Hb untuk langsung menyaring kamus.',
      },
      {
        target: '.dn-guide-list',
        title: 'Baca arti & saran mitigasi',
        body: 'Ketuk tiap kartu istilah untuk melihat rentang normal, arti klinis, dan tindak lanjut yang disarankan.',
      },
    ],
    faq: DOCTOR_GENERAL_FAQ,
  },
  'doctor-notes:questions': {
    title: 'Daftar Tanya Dokter',
    intro: 'Catat semua pertanyaan sebelum kontrol agar tidak lupa saat bertemu dokter atau bidan.',
    steps: [
      {
        target: '.dn-tab-toggle button:nth-child(4)',
        title: 'Sedang di tab Tanya Dokter',
        body: 'Kumpulkan semua pertanyaan dari rumah agar konsultasi lebih terarah dan tenang.',
      },
      {
        target: '.dn-add-q-form',
        title: 'Tulis & tambah pertanyaan',
        body: 'Ketik pertanyaan di kolom ini lalu tekan tombol plus (+) untuk menyimpannya ke daftar.',
      },
      {
        target: '.dn-questions-list',
        title: 'Centang saat sudah dijawab',
        body: 'Ketuk kartu pertanyaan untuk menandainya "Sudah Dijawab Dokter", atau hapus lewat ikon tempat sampah.',
      },
    ],
    faq: DOCTOR_GENERAL_FAQ,
  },
  supplements: {
    title: 'Jadwal Suplemen',
    intro: 'Atur jadwal minum suplemen harian, pantau progres TTD, dan tambahkan obat resep dokter.',
    steps: [
      {
        target: '.sp-progress',
        title: 'Progres minum hari ini',
        body: 'Menghitung berapa suplemen yang sudah diminum hari ini serta progres target 90 Tablet Tambah Darah (TTD).',
      },
      {
        target: '.sp-tabs',
        title: '4 tab: Jadwal, Stok, Komposisi, Panduan',
        body: 'Pindah ke "Stok" untuk pengingat beli ulang, "Komposisi" untuk scan label foto suplemen, dan "Panduan" untuk info interaksi.',
      },
      {
        target: '.sp-row',
        title: 'Centang saat selesai minum',
        body: 'Ketuk kotak centang di kiri suplemen setelah diminum. Bila stok diatur, sisa tablet otomatis berkurang 1.',
      },
      {
        target: '.sp-custom',
        title: 'Tambah obat resep dokter',
        body: 'Gunakan formulir ini untuk menambah jadwal pengingat vitamin tambahan atau obat resep khusus dari dokter.',
      },
    ],
    faq: SUPPLEMENTS_FAQ,
  },
  'supplements:stok': {
    title: 'Stok & Pengingat Suplemen',
    intro: 'Pantau sisa jumlah tablet suplemen dan atur pengingat otomatis sebelum kehabisan.',
    steps: [
      {
        target: '#sp-tab-stok',
        title: 'Sedang di tab Stok',
        body: 'Di sini Mama dan Papa bisa melacak sisa tablet tiap suplemen agar sempat membeli ulang sebelum habis.',
      },
      {
        target: '.sst-summary',
        title: 'Ringkasan status stok',
        body: 'Menampilkan berapa suplemen yang stoknya aman dan mana yang sudah mendekati batas pengingat.',
      },
      {
        target: '.sst-list, .sst-root',
        title: 'Atur jumlah stok & batas ingat',
        body: 'Ketuk "Atur Stok" atau tombol tambah/kurang (+/-), tentukan batas "Ingatkan jika sisa", lalu simpan.',
      },
    ],
    faq: SUPPLEMENTS_FAQ,
  },
  'supplements:komposisi': {
    title: 'Cek Komposisi Suplemen',
    intro: 'Foto label komposisi suplemen atau input manual untuk menghitung kecukupan nutrisi harian Mama.',
    steps: [
      {
        target: '#sp-tab-komposisi',
        title: 'Sedang di tab Komposisi',
        body: 'Bandingkan total kandungan vitamin yang Mama minum terhadap kebutuhan harian ibu hamil (AKG).',
      },
      {
        target: '.sga-actions-row',
        title: 'Scan foto label atau input manual',
        body: 'Ketuk "Foto / Pilih Label Komposisi" (pakai AI Key) atau pilih "Input Manual" untuk memasukkan kandungan vitamin.',
      },
      {
        target: '.sga-presets',
        title: 'Tambah cepat produk umum',
        body: 'Bisa juga ketuk salah satu preset produk vitamin bumil di sini untuk langsung mencoba perhitungan kecukupan nutrisi.',
      },
    ],
    faq: SUPPLEMENTS_FAQ,
  },
  'supplements:panduan': {
    title: 'Panduan & Interaksi Vitamin',
    intro: 'Pelajari fungsi, dosis acuan, dan aturan jarak minum antar suplemen (seperti TTD dan Kalsium).',
    steps: [
      {
        target: '#sp-tab-panduan',
        title: 'Sedang di tab Panduan',
        body: 'Berisi panduan ringkas manfaat, dosis, dan interaksi suplemen sesuai trimester Mama.',
      },
      {
        target: '.sp-guide__toggle',
        title: 'Buka detail tiap suplemen',
        body: 'Ketuk nama suplemen untuk membaca waktu minum terbaik, hal yang membantu penyerapan, dan pantangannya.',
      },
      {
        target: '.sp-safety__head',
        title: 'Catatan keamanan & rujukan',
        body: 'Pastikan selalu menyesuaikan dosis akhir dengan hasil lab dan anjuran dokter Sp.OG atau bidan.',
      },
    ],
    faq: SUPPLEMENTS_FAQ,
  },
  'symptom-tracker': {
    title: 'Pelacak Gejala',
    intro: 'Catat keluhan harian Mama lalu lihat rekapnya untuk dibawa saat kontrol.',
    steps: [
      {
        target: '.sym-chip-grid',
        title: 'Pilih keluhan yang dirasakan',
        body: 'Ketuk satu atau beberapa keluhan hari ini seperti Mual, Kram Betis, atau Pusing. Ketuk lagi untuk membatalkan.',
      },
      {
        target: '.sym-sleep-wrap',
        title: 'Catat kualitas tidur semalam',
        body: 'Pilih kondisi tidur Mama (Nyenyak, Cukup, atau Kurang Tidur) agar pola kelelahan ikut terekam.',
      },
      {
        target: '.sym-notes-wrap',
        title: 'Tambah catatan & simpan',
        body: 'Tulis detail pemicu bila perlu, lalu tekan tombol "Simpan Catatan Gejala" tepat di bawah kotak ini.',
      },
      {
        target: '.sym-recap-head',
        title: 'Rekap 7, 14, atau 30 hari',
        body: 'Lihat pola keluhan yang paling sering muncul lalu cetak PDF atau kirim lewat WA untuk dibawa saat kontrol.',
      },
    ],
    faq: [
      { q: 'Data saya tersimpan di mana?', a: 'Di perangkat ini. Bila Mama login, catatan gejala ikut terkirim ke cloud lewat "Unggah ke Cloud" di halaman Profil.' },
      { q: 'Bagaimana menghapus catatan?', a: 'Di "Riwayat Harian", ketuk ikon tempat sampah pada catatan tersebut. Menghapus langsung tanpa konfirmasi.' },
      { q: 'Boleh mencatat lebih dari sekali sehari?', a: 'Boleh, setiap simpan menambah catatan baru di riwayat. Tidak ada tombol ubah, jadi hapus dan catat ulang bila ingin mengganti.' },
      { q: 'Apakah ini untuk diagnosis?', a: 'Bukan. Pelacak ini hanya membantu Mama dan dokter melihat pola keluhan. Untuk keluhan yang mengkhawatirkan, hubungi dokter atau bidan.' },
    ],
  },
};
