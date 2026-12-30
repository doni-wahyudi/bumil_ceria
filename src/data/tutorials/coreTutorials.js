const HOME_FAQ = [
  { q: 'Kenapa Beranda kosong dan muncul "Buka Profil"?', a: 'HPHT belum diisi. Lengkapi di halaman Profil agar ringkasan mingguan tampil.' },
  { q: 'Apa bedanya tab Mama, Papa, dan Si Kecil?', a: 'Mama berisi menu kesehatan harian, Papa berisi menu siaga dan misi dukungan, Si Kecil berisi visual janin, tumbuh kembang, dan USG.' },
  { q: 'Apakah tips keluhan dan perkiraan ukuran janin itu diagnosis dokter?', a: 'Bukan. Itu panduan umum per minggu kehamilan. Hasil pemeriksaan dokter atau bidan tetap menjadi acuan utama.' },
  { q: 'Di mana catatan air dan TTD tersimpan?', a: 'Tersimpan di perangkat ini. Data bisa dicadangkan dari halaman Profil.' },
];

const TIMELINE_FAQ = [
  { q: 'Bagaimana minggu kehamilan dihitung?', a: 'Dari HPHT yang Mama isi di Profil. Kalau tanggal diubah di Profil, timeline ikut menyesuaikan.' },
  { q: 'Apakah ukuran dan saran di sini berlaku pasti untuk setiap bayi?', a: 'Tidak. Angkanya rata-rata dan bukan diagnosis. Hasil pemeriksaan dokter tetap menjadi acuan utama.' },
  { q: 'Kenapa checklist di sini tampil Mama atau Papa?', a: 'Mengikuti peran yang sedang aktif. Peran bisa diganti lewat tab di Beranda atau tombol "Mama" dan "Papa" di halaman Checklist.' },
  { q: 'Di mana status USG yang ditandai tersimpan?', a: 'Tersimpan di perangkat ini. Tombol "Tandai Belum Dilakukan" muncul untuk membatalkannya.' },
];

export const CORE_TUTORIALS = {
  'home:mama': {
    title: 'Beranda Mama',
    intro: 'Ringkasan harian kehamilan dan pintasan utama khusus untuk kesehatan Mama.',
    steps: [
      {
        target: '.home-pulse',
        title: 'Ringkasan usia kehamilan',
        body: 'Menampilkan minggu, hari, HPL, dan progres kehamilan. Ketuk tombol "Anak ke-..." di kiri atas kartu untuk membuka Profil.',
      },
      {
        target: '.home-hub-tabs',
        title: 'Pilih ruang Mama, Papa, atau Si Kecil',
        body: 'Ketuk salah satu dari tiga tab peran ini untuk berpindah ke ruang Mama, Papa, atau Si Kecil.',
      },
      {
        target: '.home-spotlight--mama .home-spotlight__controls',
        title: 'Catat cepat Air & TTD hari ini',
        body: 'Ketuk tombol "Air" setiap minum segelas air dan tombol "TTD" setelah minum tablet tambah darah hari ini.',
      },
      {
        target: '.home-shortcut-grid',
        title: '5 fitur harian Mama + Selengkapnya',
        body: 'Lima menu terpenting tampil paling depan. Ketuk kotak "Selengkapnya" di pojok kanan bawah untuk membuka 10 fitur Mama lainnya.',
      },
      {
        target: '.home-dua-card--mama',
        title: 'Doa pilihan harian Mama',
        body: 'Geser doa dengan panah kiri/kanan, ketuk "Salin", atau buka "Semua Doa" untuk daftar doa lengkap.',
      },
      {
        target: '.home-tips-drawer',
        title: 'Tips & solusi keluhan minggu ini',
        body: 'Ketuk laci ini untuk membaca saran mingguan, ilustrasi posisi nyaman, dan solusi berdasarkan keluhan yang dirasakan Mama.',
      },
    ],
    faq: HOME_FAQ,
  },
  'home:papa': {
    title: 'Beranda Papa',
    intro: 'Pusat siaga, doa penguat, dan misi dukungan mingguan khusus untuk Papa.',
    steps: [
      {
        target: '.home-pulse',
        title: 'Pantau usia kehamilan & sisa hari HPL',
        body: 'Lihat posisi minggu kehamilan Mama dan hitung mundur menuju hari perkiraan lahir dari sini.',
      },
      {
        target: '.home-hub-tabs',
        title: 'Sedang di ruang Papa',
        body: 'Papa bisa berpindah kapan saja antara ruang Mama, Papa, dan Si Kecil lewat tiga tab ini.',
      },
      {
        target: '.home-spotlight--papa .home-spotlight__controls',
        title: 'Pintasan cepat misi Papa',
        body: 'Ketuk tombol ini untuk langsung membuka seluruh daftar persiapan dan tugas dukungan Papa.',
      },
      {
        target: '.home-shortcut-grid',
        title: '5 fitur siaga Papa + Selengkapnya',
        body: 'Siaga Lahir, Faskes & IGD, Checklist Papa, Belanja Bayi, dan Biaya tampil teratas. Ketuk "Selengkapnya" untuk 7 fitur lainnya.',
      },
      {
        target: '.home-dua-card--papa',
        title: 'Doa & ayat penguat untuk Papa',
        body: 'Geser kartu ini untuk membaca doa khusus ayah dan suami selama mendampingi kehamilan Mama.',
      },
      {
        target: '.papa-voice-card',
        title: 'Pengingat bicara dengan Si Kecil',
        body: 'Saat Si Kecil mulai bisa mendengar di minggu ke-18, Papa bisa atur jam pengingat harian, lihat ide obrolan hangat, dan catat rutinitas menyapa Si Kecil.',
      },
      {
        target: '.home-papa-card',
        title: 'Misi hangat Papa hari ini',
        body: 'Centang aksi dukungan harian Papa di sini, lalu ketuk tombol di bawahnya untuk mengirim pesan semangat ke WhatsApp Mama.',
      },
    ],
    faq: HOME_FAQ,
  },
  'home:baby': {
    title: 'Beranda Si Kecil',
    intro: 'Pantau tumbuh kembang janin di dalam rahim, USG, tendangan, hingga nama Si Kecil.',
    steps: [
      {
        target: '.home-pulse',
        title: 'Usia janin & hitung mundur lahir',
        body: 'Menampilkan usia Si Kecil dalam minggu dan hari, progres kehamilan, serta perkiraan hari lahir (HPL).',
      },
      {
        target: '.home-hub-tabs',
        title: 'Sedang di ruang Si Kecil',
        body: 'Semua fitur dan visual di bawah difokuskan untuk memantau perkembangan Si Kecil minggu demi minggu.',
      },
      {
        target: '.home-spotlight--baby',
        title: 'Ukuran & jadwal USG terdekat',
        body: 'Kartu ini merangkum perbandingan ukuran dan perkembangan Si Kecil minggu ini, serta tombol cepat menuju jadwal USG terdekat.',
      },
      {
        target: '.home-shortcut-grid',
        title: '5 fitur pantau Si Kecil + Selengkapnya',
        body: 'Akses cepat USG & AI, Timeline 40 Mg, Tendangan, Album Foto, dan Nama Bayi. Ketuk "Selengkapnya" untuk fitur bayi lainnya.',
      },
      {
        target: '.fwv-card',
        title: 'Visualisasi Janin di Dalam Rahim',
        body: 'Kartu interaktif ini menggambarkan perbandingan ukuran, perkiraan panjang, berat, dan detak jantung Si Kecil minggu ini.',
      },
      {
        target: '.fwv-toolbar',
        title: 'Ganti tampilan & simulasi tendangan',
        body: 'Coba tombol mode Proporsi / Zoom untuk melihat detail organ janin, atau ketuk tombol simulasi gerakan tendangan.',
      },
      {
        target: '.home-baby-names-card',
        title: 'Inspirasi & favorit nama bayi',
        body: 'Lihat inspirasi rangkaian nama sesuai gender atau daftar nama favorit yang sudah disimpan, lalu ketuk "Semua" untuk membuka kamus dan perangkai nama.',
      },
    ],
    faq: HOME_FAQ,
  },
  home: {
    title: 'Beranda',
    intro: 'Ringkasan harian kehamilan dengan jalan pintas ke fitur utama untuk Mama, Papa, dan Si Kecil.',
    steps: [
      {
        target: '.home-pulse',
        title: 'Ringkasan usia kehamilan',
        body: 'Menampilkan minggu, hari, HPL, dan progres kehamilan. Ketuk tombol "Anak ke-..." untuk membuka Profil.',
      },
      {
        target: '.home-hub-tabs',
        title: 'Pilih ruang Mama, Papa, atau Si Kecil',
        body: 'Ketuk tab peran untuk menyesuaikan menu pintasan dan ringkasan di bawahnya.',
      },
      {
        target: '.home-shortcut-grid',
        title: '5 fitur utama + Selengkapnya',
        body: 'Lima menu terpenting tampil paling depan. Ketuk "Selengkapnya" untuk melihat seluruh fitur peran aktif.',
      },
    ],
    faq: HOME_FAQ,
  },
  timeline: {
    title: 'Timeline Mingguan',
    intro: 'Melihat visual janin di dalam rahim, perkembangan bayi, tips Mama, dan jadwal USG dari minggu 1 sampai 40.',
    steps: [
      {
        target: '.timeline-tabs',
        title: 'Pindah Mingguan & Jadwal USG',
        body: 'Gunakan tab ini untuk berpindah antara perkembangan mingguan dan daftar lengkap "Jadwal USG".',
      },
      {
        target: '#week-selector',
        title: 'Geser dan pilih minggu 1 sampai 40',
        body: 'Geser deretan angka minggu lalu ketuk angka mana saja untuk mengecek kondisi Si Kecil di minggu tersebut.',
      },
      {
        target: '.fwv-card',
        title: 'Visual Janin di Dalam Rahim',
        body: 'Lihat ilustrasi posisi dan ukuran janin, coba mode Zoom, atau geser slider minggu langsung di kartu ini.',
      },
      {
        target: '.timeline-week-card',
        title: 'Ringkasan perkembangan bayi',
        body: 'Memuat perbandingan ukuran buah/benda, perkembangan utama minggu terpilih, serta jadwal USG terdekat.',
      },
      {
        target: '.timeline-section-toggle',
        title: 'Buka tips Mama & checklist minggu ini',
        body: 'Ketuk kartu lipat ini untuk melihat panduan keluhan mingguan, ilustrasi posisi aman, dan checklist Mama/Papa.',
      },
    ],
    faq: TIMELINE_FAQ,
  },
  'timeline:usg': {
    title: 'Jadwal USG',
    intro: 'Daftar tonggak pemeriksaan USG penting dari trimester 1 sampai 3 beserta pengingat kalender.',
    steps: [
      {
        target: '.timeline-tabs',
        title: 'Sedang di tab Jadwal USG',
        body: 'Ketuk tab "Mingguan" kapan saja bila ingin kembali melihat visual janin dan detail minggu 1 sampai 40.',
      },
      {
        target: '.usg-item__card',
        title: 'Ketuk kartu USG untuk detail',
        body: 'Setiap kartu memuat tujuan pemeriksaan USG, hal yang dicek dokter, tombol "Tandai Sudah Dilakukan", dan simpan ke kalender HP (.ics).',
      },
    ],
    faq: TIMELINE_FAQ,
  },
  checklist: {
    title: 'Checklist Kehamilan',
    intro: 'Daftar tugas persiapan kehamilan per minggu untuk Mama dan Papa, plus tab Tas Bersalin.',
    steps: [
      {
        target: '.checklist-subtabs',
        title: 'Tab Checklist & Tas Bersalin',
        body: 'Berpindah langsung antara Checklist mingguan dan daftar Tas Bersalin RS lewat dua tab ini.',
      },
      {
        target: '.checklist-header',
        title: 'Pilih peran Mama atau Papa',
        body: 'Ketuk sakelar peran di kanan atas ini untuk melihat daftar tugas khusus Mama atau tugas dukungan Papa.',
      },
      {
        target: '.checklist-progress-card',
        title: 'Pantau persentase kesiapan',
        body: 'Menghitung otomatis berapa banyak persiapan yang sudah tuntas dari seluruh target minggu berjalan.',
      },
      {
        target: '.checklist-controls-bar',
        title: 'Fokus minggu & lipat kategori',
        body: 'Pilih "Fokus Mg ..." agar daftar tetap ringkas, atau pakai tombol "Tutup Semua" / "Buka Semua".',
      },
      {
        target: '.cwt-card',
        title: 'Tambah jadwal & ceklis kustom',
        body: 'Mama dan Papa bisa menambahkan sendiri jadwal USG, kontrol dokter, yoga, atau pengingat jam khusus per minggu lengkap dengan ekspor kalender HP.',
      },
      {
        target: '.checklist-category-card',
        title: 'Centang tugas yang selesai',
        body: 'Ketuk tugas untuk mencentang, atau ketuk lagi untuk membatalkan. Tugas berlabel "Penting" sebaiknya didahulukan.',
      },
    ],
    faq: [
      { q: 'Di mana centang saya tersimpan?', a: 'Tersimpan di perangkat ini. Checklist juga ikut terunggah bila Mama memakai "Unggah ke Cloud" di Profil.' },
      { q: 'Apakah tugas selesai bisa dibatalkan?', a: 'Bisa. Ketuk lagi tugas yang sudah dicentang. Atau lihat dulu lewat filter "Sudah Selesai".' },
      { q: 'Kenapa tugas dalam kategori terlihat sedikit?', a: 'Daftar dalam kategori bisa digulir. Ketuk "Buka Penuh" untuk menampilkan semuanya sekaligus.' },
      { q: 'Tas rumah sakit ada di mana?', a: 'Di tab "Tas Bersalin" pada bagian atas halaman ini, isinya sama dengan halaman Tas Rumah Sakit.' },
    ],
  },
  'hospital-bag': {
    title: 'Tas Rumah Sakit',
    intro: 'Daftar barang bawaan persalinan untuk Mama, bayi, dan Papa lengkap dengan dokumen.',
    steps: [
      {
        target: '.hb-progress-card',
        title: 'Cek kesiapan & saran berkemas',
        body: 'Lihat jumlah barang yang sudah masuk tas beserta saran waktu berkemas sesuai trimester Mama saat ini.',
      },
      {
        target: '.hb-tabs',
        title: 'Pilih tab Mama, Bayi, atau Papa',
        body: 'Barang bawaan dibagi ke tiga tab agar mudah dicek bersama. Angka di tiap tab menunjukkan progresnya.',
      },
      {
        target: '.hb-filter-bar',
        title: 'Saring atau tambah barang',
        body: 'Gunakan filter "Semua", "Belum", atau "Sudah", dan ketuk tombol "Tambah" bila ingin memasukkan barang bawaan pribadi.',
      },
      {
        target: '.hb-items-list',
        title: 'Centang barang yang sudah siap',
        body: 'Ketuk setiap barang saat sudah masuk koper persalinan. Barang tambahan buatan sendiri bisa dihapus lewat ikon sampah.',
      },
      {
        target: '.hb-share-row',
        title: 'Kirim sisa barang ke WA Papa',
        body: 'Ketuk tombol ini untuk mengirim otomatis daftar barang yang belum siap langsung ke WhatsApp Papa.',
      },
    ],
    faq: [
      { q: 'Apakah barang bawaan aplikasi bisa dihapus?', a: 'Tidak. Hanya barang tambahan buatan Mama yang punya tombol hapus. Barang bawaan cukup dibiarkan belum dicentang.' },
      { q: 'Nomor WhatsApp Papa diisi di mana?', a: 'Di Profil, bagian "Kartu P4K & Rencana Persalinan", kolom "Nomor WhatsApp Papa / Pendamping".' },
      { q: 'Kapan sebaiknya mulai berkemas?', a: 'Aplikasi menyarankan santai di trimester 1, mencicil di trimester 2, dan menyusun tas di trimester 3. Ini hanya panduan umum.' },
      { q: 'Di mana centang dan barang tambahan tersimpan?', a: 'Tersimpan di perangkat ini.' },
    ],
  },
  profile: {
    title: 'Profil & Pengaturan',
    intro: 'Mengatur data kehamilan, tampilan aplikasi, cadangan data, dan sinkronisasi cloud.',
    steps: [
      {
        target: '.profile-summary',
        title: 'Ringkasan data kehamilan',
        body: 'Lihat usia kehamilan, HPHT, dan HPL aktif di kartu ini. Semua hitungan aplikasi mengacu pada data di sini.',
      },
      {
        target: '.profile-avatars-card',
        title: 'Ubah foto profil keluarga',
        body: 'Pasang foto Mama, Papa, atau foto/USG Si Kecil di sini. Kapan saja bisa dikembalikan ke ilustrasi bawaan.',
      },
      {
        target: '.profile-preg-card',
        title: 'Kelola profil kehamilan / anak',
        body: 'Ketuk "Tambah Anak" bila ingin mencatat kehamilan berikutnya secara terpisah tanpa menimpa data sebelumnya.',
      },
      {
        target: '.profile-theme-card',
        title: 'Pilih tema warna nyaman',
        body: 'Ganti tampilan antara Terang, Sage, Gelap, Malam, atau ikuti pengaturan HP secara otomatis.',
      },
      {
        target: '.profile-sections',
        title: 'Edit data pribadi, P4K & AI Key',
        body: 'Ketuk masing-masing baris untuk mengedit nama orang tua, patokan HPL, kontak P4K, hingga API Key AI Vision.',
      },
      {
        target: '.profile-cloud-card',
        title: 'Sinkronisasi cloud',
        body: 'Bila masuk dengan akun, ketuk "Unggah ke Cloud" untuk menyimpan atau "Tarik Cloud" untuk mengambil data ke perangkat ini.',
      },
      {
        target: '.profile-export-card',
        title: 'Cadangan JSON & cetak ringkasan medis',
        body: 'Unduh cadangan JSON, pulihkan file cadangan, atau cetak ringkasan medis PDF dari kartu ini.',
      },
    ],
    faq: [
      { q: 'Di mana data saya disimpan?', a: 'Data tersimpan di perangkat ini dan dicadangkan ke cloud saat Mama masuk dengan akun lalu menekan "Unggah ke Cloud" atau mengaktifkan sinkronisasi otomatis.' },
      { q: 'Untuk apa "Pengaturan AI Vision (Scan USG)"?', a: 'Untuk memasukkan API Key milik sendiri agar fitur scan USG bisa dipakai. Key hanya disimpan di perangkat dan tidak ikut ke cloud. Gunakan "Tes Koneksi" untuk mengecek.' },
      { q: 'Apa yang terjadi kalau saya menekan "Reset Semua Data"?', a: 'Semua data lokal dihapus dan Mama keluar dari akun, setelah konfirmasi. Sebaiknya "Cadangkan JSON" dulu.' },
    ],
  },
};
