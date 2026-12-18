const POSTPARTUM_FAQ = [
  { q: 'Boleh dibuka sebelum melahirkan?', a: 'Boleh. Panduan nifas, menyusui, dan imunisasi bisa dilihat dulu. Data kelahiran baru diisi setelah si Kecil lahir.' },
  { q: 'Di mana datanya disimpan?', a: 'Di perangkat ini. Setiap ketukan centang atau pencatatan langsung tersimpan tanpa tombol simpan tambahan.' },
  { q: 'Bagaimana menghapus catatan menyusui yang salah?', a: 'Pada "Riwayat Menyusui Hari Ini", tekan ikon tempat sampah di sesi yang salah. Centang nifas dan imunisasi dibatalkan dengan mengetuknya sekali lagi.' },
  { q: 'Apakah ini pengganti pemeriksaan nifas atau imunisasi di fasilitas kesehatan?', a: 'Bukan. Ini hanya pengingat dan catatan pribadi. Jadwal kontrol dan imunisasi tetap dilakukan bersama bidan atau dokter.' },
];

const BABY_NAMES_FAQ = [
  { q: 'Di mana favorit saya disimpan?', a: 'Di perangkat ini, terpisah untuk tiap kehamilan yang aktif.' },
  { q: 'Bagaimana menghapus nama dari favorit?', a: 'Di tab "Favorit", tekan ikon tempat sampah. Mengetuk ikon hati yang sudah terisi di daftar nama juga menghapusnya.' },
  { q: 'Apa fungsi "Pakai sbg Panggilan"?', a: 'Tombol di tab "Favorit" ini memasang nama tersebut sebagai nama panggilan si Kecil di profil Mama.' },
  { q: 'Apakah "Buat Ide" dari AI wajib dipakai?', a: 'Tidak, fitur ini opsional dan hanya jalan kalau API Key AI sudah diatur di aplikasi. Tanpa itu, daftar nama bawaan tetap bisa dipakai penuh.' },
];

export const CARE_TUTORIALS = {
  'birth-plan': {
    title: 'Rencana Persalinan',
    intro: 'Tulis harapan Mama dan Papa untuk persalinan, lalu cetak atau kirim agar mudah didiskusikan dengan dokter atau bidan.',
    steps: [
      {
        target: '.bp-form .bp-field',
        title: 'Tulis pendamping & harapan',
        body: 'Ubah nama pendamping dan harapan proses persalinan sesuai keinginan Mama. Isian awal hanya contoh dan bebas diedit.',
      },
      {
        target: '.bp-check-list',
        title: 'Centang preferensi persalinan',
        body: 'Ketuk pilihan suasana ruang, manajemen nyeri, hingga momen IMD setelah lahir. Ketuk lagi untuk membatalkan.',
      },
      {
        target: '.bp-actions',
        title: 'Simpan rencana persalinan',
        body: 'Tekan "Simpan Birth Plan" di bagian ini setelah selesai mengisi agar seluruh pilihan tersimpan.',
      },
      {
        target: '.bp-export-row',
        title: 'Cetak PDF atau kirim ke WA',
        body: 'Gunakan "Cetak / PDF" untuk dibawa ke ruang periksa atau "Kirim ke WA" agar Papa dan bidan mudah membacanya.',
      },
    ],
    faq: [
      { q: 'Di mana rencana saya disimpan?', a: 'Tersimpan di perangkat ini saat Mama menekan "Simpan Birth Plan". Kalau belum disimpan, perubahan hilang saat halaman ditutup.' },
      { q: 'Bagaimana cara mengubahnya?', a: 'Buka halaman ini lagi, ubah isian atau centang yang diinginkan, lalu tekan "Simpan Birth Plan" lagi.' },
      { q: 'Apakah Birth Plan itu aturan yang wajib diikuti?', a: 'Bukan. Ini hanya daftar harapan untuk didiskusikan. Keputusan medis tetap mengikuti kondisi Mama dan si Kecil bersama tenaga kesehatan.' },
      { q: 'Kirim ke WA dikirim ke siapa?', a: 'Pesan dibuka di WhatsApp dengan ringkasan rencana. Kalau nomor WhatsApp Papa sudah ada di profil, nomor itu dipakai. Kalau tidak, Mama memilih sendiri penerimanya.' },
    ],
  },
  postpartum: {
    title: 'Nifas 40 Hari',
    intro: 'Pendamping pemulihan nifas Mama, pencatatan menyusui, dan checklist imunisasi dasar Si Kecil.',
    steps: [
      {
        target: '.pp-pre-birth, .pp-born-summary',
        title: 'Catat momen kelahiran Si Kecil',
        body: 'Setelah bayi lahir, isi nama panggilan, tanggal lahir, berat, dan panjang lahir di kartu ini. Bisa diubah lagi kapan saja.',
      },
      {
        target: '.pp-tabs',
        title: '3 tab: Nifas, Menyusui, Imunisasi',
        body: 'Berpindah antara checklist pemulihan nifas 40 hari, pencatat sesi ASI, dan jadwal imunisasi dasar Si Kecil.',
      },
      {
        target: '.pp-list',
        title: 'Centang perawatan lembut Mama',
        body: 'Ketuk setiap item perawatan nifas yang sudah dilakukan hari ini dan baca panduan kontrol nifas di bawahnya.',
      },
    ],
    faq: POSTPARTUM_FAQ,
  },
  'postpartum:feeding': {
    title: 'Pencatat Menyusui & ASI',
    intro: 'Rekam sesi menyusui kiri, kanan, atau ASIP/botol beserta durasinya tiap hari.',
    steps: [
      {
        target: '.pp-tabs',
        title: 'Sedang di tab Menyusui',
        body: 'Gunakan tab ini untuk mencatat pola menyusui harian Si Kecil.',
      },
      {
        target: '.pp-side-row',
        title: 'Pilih sisi Kiri, Kanan, atau ASIP',
        body: 'Pilih payudara kiri, kanan, atau botol/ASIP agar Mama ingat sisi terakhir saat menyusui berikutnya.',
      },
      {
        target: '.pp-feed-row',
        title: 'Isi durasi lalu simpan sesi',
        body: 'Masukkan lama menyusui dalam menit lalu tekan "Catat Sesi". Sesi tersimpan di riwayat hari ini di bawahnya.',
      },
    ],
    faq: POSTPARTUM_FAQ,
  },
  'postpartum:immunization': {
    title: 'Checklist Imunisasi Dasar',
    intro: 'Pantau dan tandai jadwal imunisasi wajib dasar Si Kecil dari baru lahir hingga 9 bulan.',
    steps: [
      {
        target: '.pp-tabs',
        title: 'Sedang di tab Imunisasi',
        body: 'Memuat daftar imunisasi dasar IDAI/Kemenkes agar tidak ada jadwal vaksin yang terlewat.',
      },
      {
        target: '.pp-list',
        title: 'Centang vaksin yang sudah diberikan',
        body: 'Ketuk tiap item imunisasi yang sudah diterima Si Kecil di posyandu, bidan, atau dokter anak.',
      },
    ],
    faq: POSTPARTUM_FAQ,
  },
  'baby-names': {
    title: 'Rekomendasi Nama Bayi',
    intro: 'Cari ide dan arti nama bayi, rangkai sendiri, lalu kumpulkan favorit Mama dan Papa.',
    steps: [
      {
        target: '.bn-tabs',
        title: '4 mode: Rangkaian, Kamus, Rangkai, Favorit',
        body: 'Lihat rangkaian siap pakai, jelajahi kamus satuan A-Z, rangkai nama sendiri, atau bandingkan daftar Favorit.',
      },
      {
        target: '.bn-filters',
        title: 'Saring gender, nuansa & arti',
        body: 'Pilih Putra, Putri, atau Unisex, pilih nuansa nama, atau cari kata arti tertentu misalnya "cahaya".',
      },
      {
        target: '.bn-card',
        title: 'Baca arti & simpan ke Favorit',
        body: 'Ketuk ikon hati di pojok kartu nama yang Mama dan Papa sukai agar masuk ke tab Favorit.',
      },
    ],
    faq: BABY_NAMES_FAQ,
  },
  'baby-names:rangkai': {
    title: 'Perangkai Nama Bayi',
    intro: 'Susun sendiri kombinasi Nama Depan, Tengah, Ketiga, dan Belakang lengkap dengan arti gabungannya.',
    steps: [
      {
        target: '.bn-tabs',
        title: 'Sedang di tab Rangkai',
        body: 'Di sini Mama dan Papa bisa menyusun sendiri rangkaian nama Si Kecil.',
      },
      {
        target: '.bn-builder-preview',
        title: 'Pratinjau nama & arti gabungan',
        body: 'Hasil rangkaian nama dan arti tiap kata langsung tampil otomatis di kartu pratinjau ini.',
      },
      {
        target: '.bn-builder-controls',
        title: 'Pilih unsur nama atau Acak Harmonis',
        body: 'Pilih kata untuk tiap posisi nama atau tekan "Acak Harmonis" untuk ide cepat, lalu tekan "Simpan Rangkaian".',
      },
    ],
    faq: BABY_NAMES_FAQ,
  },
  'baby-names:favorit': {
    title: 'Daftar Nama Favorit',
    intro: 'Bandingkan nama pilihan Mama dan Papa, beri tanda sepakat, dan pasang sebagai nama panggilan.',
    steps: [
      {
        target: '.bn-tabs',
        title: 'Sedang di tab Favorit',
        body: 'Semua nama yang diberi tanda hati dari tab Rangkaian, Kamus, atau Rangkai berkumpul di sini.',
      },
      {
        target: '.bn-fav-bar',
        title: 'Diskusikan favorit lewat WA',
        body: 'Ketuk tombol di bar ini untuk mengirim daftar nama favorit langsung ke WhatsApp pasangan.',
      },
      {
        target: '.bn-card',
        title: 'Beri status sepakat atau jadikan panggilan',
        body: 'Tandai "Sepakat Berdua", "Pilihan Mama", atau "Pilihan Papa", lalu pakai sebagai nama panggilan Si Kecil di Profil.',
      },
    ],
    faq: BABY_NAMES_FAQ,
  },
  activities: {
    title: 'Aktivitas & Gerak Sehat',
    intro: 'Rekomendasi gerak harian yang disesuaikan dengan trimester dan minggu kehamilan Mama.',
    steps: [
      {
        target: '.act-filters',
        title: 'Filter kategori & trimester',
        body: 'Saring jenis aktivitas (Gerak, Panggul, Napas) atau atur kotak centang agar hanya menampilkan aktivitas aman trimester ini.',
      },
      {
        target: '.act-yoga-banner',
        title: 'Pintasan khusus Yoga Prenatal',
        body: 'Ingin latihan yoga berdurasi dengan timer dan variasi alat? Ketuk spanduk ini kapan saja.',
      },
      {
        target: '.act-card',
        title: 'Buka panduan & ilustrasi aman',
        body: 'Ketuk "Panduan & Catatan Aman" pada kartu aktivitas untuk melihat langkah, ilustrasi, dan rambu keamanannya.',
      },
      {
        target: '.act-done-btn',
        title: 'Catat aktivitas selesai hari ini',
        body: 'Tekan "Catat" saat selesai bergerak; tombol berubah jadi "Sudah" dan menambah progres hari ini.',
      },
    ],
    faq: [
      { q: 'Di mana catatan "Sudah" disimpan?', a: 'Di perangkat ini, per tanggal dan per kehamilan aktif. Besok daftar hari ini mulai dari kosong lagi.' },
      { q: 'Bagaimana membatalkan catatan?', a: 'Tekan tombol "Sudah" sekali lagi, maka kembali menjadi "Catat".' },
      { q: 'Kenapa aktivitas tertentu tidak muncul?', a: 'Mungkin belum sesuai trimester atau minggu kehamilan Mama. Matikan kotak "Sesuaikan dengan Trimester..." untuk melihat semuanya.' },
      { q: 'Apakah semua aktivitas ini pasti aman untuk saya?', a: 'Ini panduan umum, bukan diagnosis. Kalau ada kondisi medis seperti kehamilan risiko tinggi, tanyakan dulu ke dokter kandungan atau bidan.' },
    ],
  },
  'prenatal-yoga': {
    title: 'Yoga Prenatal Aman',
    intro: 'Gerakan yoga ringan dengan berbagai alat, lengkap dengan langkah, catatan aman, dan timer.',
    steps: [
      {
        target: '.py-var-grid',
        title: 'Pilih variasi alat yang ada',
        body: 'Pilih "Matras Saja", "Gym Ball", "Bantal & Kursi", atau "Kettlebell / Band Ringan". Pose otomatis menyesuaikan.',
      },
      {
        target: '.py-card',
        title: 'Lihat ilustrasi & langkah pose',
        body: 'Periksa label kecocokan trimester, ilustrasi gerakan (animasi GIF bisa dijeda), serta catatan keamanan di tiap kartu.',
      },
      {
        target: '.py-card__actions',
        title: 'Mulai timer & tandai selesai',
        body: 'Tekan "Mulai Timer" untuk menghitung durasi pose, lalu ketuk tombol centang setelah Mama menyelesaikan gerakan.',
      },
      {
        target: '.py-safety',
        title: 'Baca prinsip aman latihan',
        body: 'Pastikan selalu membaca rambu keamanan di bagian bawah ini sebelum dan selama latihan yoga.',
      },
    ],
    faq: [
      { q: 'Apakah centang gerakan tersimpan?', a: 'Tidak. Centang hanya berlaku untuk sesi ini dan akan kosong lagi saat halaman ditutup atau dimuat ulang.' },
      { q: 'Apa itu panel "Timer Pose Aktif"?', a: 'Panel itu muncul setelah Mama memulai timer di satu gerakan. Dari sana Mama bisa menjeda, melanjutkan, atau mengulang waktu.' },
      { q: 'Gerakan "Fokus TM ..." artinya apa?', a: 'Gerakan itu lebih ditujukan untuk trimester lain, bukan trimester Mama saat ini. Sebaiknya tanyakan dulu ke dokter atau bidan sebelum mencobanya.' },
      { q: 'Apakah yoga ini aman untuk semua ibu hamil?', a: 'Tidak ada jaminan untuk semua kondisi. Ini panduan umum, jadi konsultasikan dulu dengan dokter kandungan atau bidan, dan berhenti bila merasa tidak nyaman.' },
    ],
  },
  'safety-checker': {
    title: 'Cek Aman Bumil',
    intro: 'Cari cepat apakah skincare, obat atau herbal, serta makanan dan minuman tergolong aman, hati-hati, atau sebaiknya dihindari saat hamil.',
    steps: [
      {
        target: '.sc-search-box',
        title: 'Ketik bahan, obat, atau makanan',
        body: 'Cari cepat misalnya "retinol", "parasetamol", "kopi", atau "sate" langsung di kotak pencarian ini.',
      },
      {
        target: '.sc-filters',
        title: 'Saring kategori & status aman',
        body: 'Filter berdasarkan Skincare, Obat & Herbal, atau Makanan, serta status Aman, Hati-hati, atau Hindari.',
      },
      {
        target: '.sc-card',
        title: 'Baca alasan & alternatif aman',
        body: 'Setiap kartu menampilkan status berwarna jelas, alasan medis singkat, serta alternatif pengganti yang lebih aman.',
      },
      {
        target: '.sc-disclaimer',
        title: 'Ingat rambu konsultasi dokter',
        body: 'Hasil cek adalah panduan umum. Bila item tidak ada atau Mama ragu, selalu tanyakan ke dokter kandungan atau apoteker.',
      },
    ],
    faq: [
      { q: 'Apakah hasilnya diagnosis atau resep?', a: 'Bukan. Ini panduan umum berdasarkan rujukan seperti ACOG, FDA/BPOM, dan Buku KIA. Kondisi pribadi Mama tetap mengikuti arahan dokter.' },
      { q: 'Kenapa item saya tidak ada?', a: 'Daftarnya ringkas, jadi belum semua item tercakup. Coba kata kunci yang lebih umum atau tanyakan langsung ke dokter atau apoteker.' },
      { q: 'Apa beda "Hati-hati" dan "Hindari"?', a: '"Hati-hati" berarti boleh dengan syarat atau batasan, sebaiknya dikonfirmasi ke tenaga medis. "Hindari" berarti sebaiknya tidak dipakai atau dikonsumsi selama hamil.' },
      { q: 'Apakah pencarian saya disimpan?', a: 'Tidak. Halaman ini hanya menampilkan daftar bawaan dan tidak menyimpan data apa pun.' },
    ],
  },
};
