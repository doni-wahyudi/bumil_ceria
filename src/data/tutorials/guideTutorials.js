const LABOR_FAQ = [
  { q: 'Apa arti pola 5-1-1?', a: 'Kontraksi teratur sekitar tiap 5 menit, berlangsung sekitar 1 menit. Bila pola ini terdeteksi, aplikasi menampilkan peringatan dan tombol ke direktori faskes.' },
  { q: 'Bagaimana menghapus riwayat?', a: 'Riwayat tendangan dihapus lewat ikon tempat sampah di tiap sesi. Riwayat kontraksi dihapus semuanya lewat "Hapus Sesi".' },
  { q: 'Apakah alat ini mendiagnosis persalinan?', a: 'Bukan. Alat ini hanya pencatat, jadi tetap hubungi dokter, bidan, atau IGD bila ragu atau gerakan janin berkurang.' },
  { q: 'Mengapa tombol WA Papa tidak membuka nomor?', a: 'Nomor WhatsApp Papa diambil dari profil. Isi dulu di Profil agar pesan langsung tertuju ke Papa.' },
];

const ISLAMIC_FAQ = [
  { q: 'Bagaimana menghapus catatan?', a: 'Ketuk ikon tempat sampah di kartu catatan. Catatan yang sudah dihapus tidak bisa dikembalikan.' },
  { q: 'Apakah semua kolom jurnal wajib diisi?', a: 'Tidak. Hanya "Catatan Hari Ini" yang wajib, sedangkan judul, syukur, dan doa khusus bersifat opsional.' },
  { q: 'Apakah centang amalan bisa dibatalkan?', a: 'Bisa. Ketuk lagi amalan atau item pustaka yang sudah dicentang untuk melepas centangnya.' },
  { q: 'Di mana catatan saya disimpan?', a: 'Tersimpan di perangkat ini. Kalau sudah login, bisa dicadangkan lewat menu Profil.' },
];

export const GUIDE_TUTORIALS = {
  nutrition: {
    title: 'Nutrisi & Mitos',
    intro: 'Panduan gizi sesuai trimester, plus pencatat air minum dan suplemen harian.',
    steps: [
      {
        target: '.ng-tracker-grid',
        title: 'Catat gelas air & TTD hari ini',
        body: 'Ketuk tombol plus/minus untuk mencatat minum air (target 8 gelas) dan centang kotak Suplemen Harian setelah minum TTD.',
      },
      {
        target: '.ng-ttd-milestone',
        title: 'Progres 90 Tablet Tambah Darah',
        body: 'Pantau akumulasi TTD selama kehamilan di bar ini. Ketuk tombol di bawahnya bila ingin atur pengingat suplemen.',
      },
      {
        target: '.ng-tabs',
        title: 'Jelajahi 4 tab panduan gizi',
        body: 'Pilih "Isi Piringku", "Superfood", "Sebaiknya Dijaga", atau "Mitos vs Fakta" untuk panduan makan harian.',
      },
      {
        target: '.ng-section',
        title: 'Baca porsi & penjelasan medis',
        body: 'Setiap kartu memuat contoh bahan pangan lokal dan penjelasan ringkas yang aman untuk trimester Mama.',
      },
    ],
    faq: [
      { q: 'Bagaimana kalau salah mencatat air minum?', a: 'Ketuk tombol minus untuk mengurangi satu gelas. Catatan air bisa diisi sampai 12 gelas per hari.' },
      { q: 'Bagaimana membuka penjelasan mitos?', a: 'Di tab "Mitos vs Fakta", ketuk pertanyaannya untuk membuka "Penjelasan Medis". Ketuk lagi untuk menutup.' },
      { q: 'Apakah ini pengganti saran dokter?', a: 'Bukan. Isinya panduan umum, jadi tanyakan ke dokter atau bidan untuk kondisi Mama secara khusus.' },
      { q: 'Di mana catatan saya disimpan?', a: 'Catatan air dan suplemen tersimpan di perangkat ini. Kalau sudah login, bisa dicadangkan lewat menu Profil.' },
    ],
  },
  calculator: {
    title: 'Kalkulator HPL',
    intro: 'Menghitung perkiraan hari lahir (HPL) dan usia kehamilan dari beberapa sumber tanggal.',
    steps: [
      {
        target: '.calc-methods',
        title: 'Pilih metode perhitungan',
        body: 'Pilih "Dari HPHT", "HPL dari USG", "Usia Saat Ini", atau "Hasil USG T1" sesuai data yang Mama miliki.',
      },
      {
        target: '.calc-input-card',
        title: 'Masukkan tanggal & siklus',
        body: 'Isi tanggal patokan di kartu ini. Jika siklus haid tidak 28 hari, geser slider siklus agar perhitungan lebih akurat.',
      },
      {
        target: '.calc-hpl-card',
        title: 'Lihat hasil HPL & terapkan',
        body: 'Tanggal HPL dan usia kehamilan langsung terhitung otomatis. Tekan "Terapkan ke Profil Saya" bila ingin menyimpannya.',
      },
      {
        target: '.calc-milestones',
        title: 'Cek tanggal milestone penting',
        body: 'Lihat perkiraan awal trimester 2, trimester 3, hingga rentang persalinan cukup bulan (37 sampai 42 minggu).',
      },
    ],
    faq: [
      { q: 'Metode mana yang paling akurat?', a: 'Menurut keterangan di halaman, USG trimester 1 (usia 8 sampai 12 minggu) adalah yang paling akurat. Kalau lupa HPHT, pakai "HPL dari USG".' },
      { q: 'Apakah menghitung saja mengubah profil saya?', a: 'Tidak. Profil baru berubah setelah Mama menekan "Terapkan ke Profil Saya".' },
      { q: 'Apakah hasilnya diagnosis medis?', a: 'Bukan. Ini hanya perkiraan, jadi tanggal resmi tetap mengikuti penjelasan dokter atau bidan.' },
      { q: 'Di mana tanggal tersimpan?', a: 'Hasil hanya disimpan setelah diterapkan, yaitu ke profil di perangkat ini. Kalau sudah login, profil bisa dicadangkan lewat menu Profil.' },
    ],
  },
  hospitals: {
    title: 'Faskes & Dokter',
    intro: 'Menyimpan kontak RS, bidan, dan dokter Mama, plus daftar faskes di Lampung dan tanda bahaya.',
    steps: [
      {
        target: '.cp-section',
        title: 'Simpan kontak dokter & RS pribadi',
        body: 'Ketuk "Tambah Kontak" di sini untuk menyimpan nomor dokter Sp.OG, bidan, atau RS pilihan dari kota mana saja di Indonesia.',
      },
      {
        target: '.hd-emergency-card',
        title: 'Kenali tanda bahaya IGD',
        body: 'Ketuk kartu ini untuk membaca daftar sinyal darurat kehamilan kapan Mama harus segera menuju IGD.',
      },
      {
        target: '.hd-controls',
        title: 'Cari & saring faskes',
        body: 'Ketik nama RS/kawasan atau pakai filter "Bisa BPJS" dan "Khusus RSIA" untuk menemukan faskes dengan cepat.',
      },
      {
        target: '.hd-card',
        title: 'Hubungi IGD atau buka Maps',
        body: 'Setiap kartu faskes punya tombol langsung untuk menelepon IGD atau membuka rute tercepat di Google Maps.',
      },
    ],
    faq: [
      { q: 'Bagaimana menghapus atau memfavoritkan kontak?', a: 'Ketuk ikon bintang untuk favorit atau ikon tempat sampah untuk menghapus. Kontak yang sudah dihapus tidak bisa dikembalikan.' },
      { q: 'Apakah kontak bisa dari kota lain?', a: 'Bisa. Kontak pribadi bebas kota di seluruh Indonesia. Daftar faskes bawaan khusus wilayah Lampung.' },
      { q: 'Kapan harus langsung ke IGD?', a: 'Ikuti daftar di "Tanda Bahaya & Protokol Darurat IGD". Bila ragu atau kondisi darurat, segera ke IGD atau hubungi tenaga kesehatan.' },
      { q: 'Di mana kontak saya disimpan?', a: 'Kontak pribadi tersimpan di perangkat ini. Kalau sudah login, bisa dicadangkan lewat menu Profil.' },
    ],
  },
  'labor-tools': {
    title: 'Hitung Tendangan Janin',
    intro: 'Mencatat 10 gerakan janin harian untuk memantau keaktifan Si Kecil.',
    steps: [
      {
        target: '.lt-tabs',
        title: 'Pilih Tendangan atau Kontraksi',
        body: 'Gunakan tab ini untuk berpindah antara "Tendangan Janin (10 Gerakan)" dan "Timer Kontraksi (5-1-1)".',
      },
      {
        target: '.lt-kick-button-wrap',
        title: 'Ketuk tiap kali Si Kecil bergerak',
        body: 'Ketuk lingkaran besar ini setiap terasa tendangan atau gerakan. Timer mulai otomatis di ketukan pertama.',
      },
      {
        target: '.lt-kick-progress-wrap',
        title: 'Pantau progres menuju 10 gerakan',
        body: 'Setelah mulai menghitung, tombol "Simpan Sesi Ini", "Reset", dan "Bagikan ke WA Papa" akan muncul di bawah bar ini.',
      },
      {
        target: '.lt-history-section',
        title: 'Riwayat sesi tendangan',
        body: 'Seluruh sesi yang disimpan tercatat berurutan di sini agar pola gerakan harian mudah dibahas saat kontrol.',
      },
    ],
    faq: LABOR_FAQ,
  },
  'labor-tools:contraction': {
    title: 'Timer Kontraksi (5-1-1)',
    intro: 'Ukur durasi dan jarak antar kontraksi untuk membantu menilai waktu tepat berangkat ke RS.',
    steps: [
      {
        target: '.lt-tabs',
        title: 'Sedang di tab Timer Kontraksi',
        body: 'Pindah ke tab "Tendangan Janin" kapan saja bila ingin menghitung gerakan Si Kecil.',
      },
      {
        target: '.lt-contraction-card',
        title: 'Mulai & hentikan saat kontraksi',
        body: 'Ketuk "Mulai Kontraksi" saat perut mulai mengencang, pilih intensitasnya, lalu ketuk "Kontraksi Berhenti" saat mereda.',
      },
      {
        target: '.lt-history-section',
        title: 'Pantau jarak antar kontraksi',
        body: 'Daftar ini menghitung durasi dan jeda otomatis. Bila terdeteksi pola 5-1-1, muncul peringatan siaga ke RS.',
      },
    ],
    faq: LABOR_FAQ,
  },
  'cost-simulator': {
    title: 'Simulasi Biaya',
    intro: 'Memperkirakan biaya persalinan di Bandar Lampung dan target tabungan bulanan menuju HPL.',
    steps: [
      {
        target: '.cs-methods-grid',
        title: 'Pilih metode persalinan',
        body: 'Pilih "Normal" atau "Sesar ERACS" sebagai dasar perhitungan rentang biaya.',
      },
      {
        target: '.cs-insurance-grid',
        title: 'Pilih skema pembayaran',
        body: 'Tentukan apakah memakai BPJS penuh, BPJS naik kelas, asuransi swasta, atau bayar mandiri.',
      },
      {
        target: '.cs-classes-grid',
        title: 'Pilih kelas kamar rawat inap',
        body: 'Untuk skema selain BPJS penuh, pilih kelas kamar (Kelas 3 sampai VVIP) untuk menyesuaikan estimasi.',
      },
      {
        target: '.cs-summary-card',
        title: 'Lihat estimasi total biaya',
        body: 'Kartu ini langsung menghitung perkiraan total biaya berdasarkan pilihan metode, skema, dan kelas kamar.',
      },
      {
        target: '.cs-savings-card',
        title: 'Hitung target tabungan bulanan',
        body: 'Masukkan dana yang sudah terkumpul lalu tekan "Simpan" untuk melihat target tabungan tiap bulan menuju HPL.',
      },
    ],
    faq: [
      { q: 'Seberapa akurat angkanya?', a: 'Hanya estimasi dari rentang tarif umum beberapa RS di Bandar Lampung. Biaya sebenarnya bisa berbeda, jadi tanyakan ke rumah sakit pilihan Mama.' },
      { q: 'Apa yang dihitung dalam target tabungan?', a: 'Rata-rata estimasi biaya ditambah dana cadangan darurat Rp 2 juta, dibagi sisa bulan menuju HPL.' },
      { q: 'Apakah pilihan metode dan kelas ikut tersimpan?', a: 'Tidak. Yang tersimpan hanya nominal tabungan, lewat tombol "Simpan".' },
      { q: 'Di mana tabungan saya disimpan?', a: 'Tersimpan di perangkat ini. Kalau sudah login, bisa dicadangkan lewat menu Profil.' },
    ],
  },
  'islamic-companion': {
    title: 'Target Ibadah Harian',
    intro: 'Pendamping amalan harian dan doa pilihan sesuai trimester kehamilan Mama.',
    steps: [
      {
        target: '.ic-tabs',
        title: '3 tab: Target Harian, Pustaka, Catatan',
        body: 'Berpindah antara checklist amalan harian, pustaka murottal/bacaan, dan jurnal refleksi kehamilan.',
      },
      {
        target: '.ic-progress-card',
        title: 'Progres ibadah & pilih trimester',
        body: 'Menampilkan capaian amalan hari ini dan pilihan fokus trimester (TM 1, TM 2, atau TM 3).',
      },
      {
        target: '.ic-checklist',
        title: 'Centang amalan yang dilakukan',
        body: 'Ketuk kartu amalan yang sudah dikerjakan hari ini. Ketuk ulang kapan saja bila ingin membatalkan centang.',
      },
      {
        target: '.ic-duas-wrap',
        title: 'Buka Doa Pilihan Trimester',
        body: 'Ketuk bagian ini untuk membaca doa lengkap tulisan Arab, Latin, beserta terjemahannya.',
      },
    ],
    faq: ISLAMIC_FAQ,
  },
  'islamic-companion:library': {
    title: 'Pustaka Islami Bumil',
    intro: 'Kumpulan rekomendasi murottal, podcast, dan buku bacaan penenang hati selama hamil.',
    steps: [
      {
        target: '.ic-tabs',
        title: 'Sedang di tab Pustaka',
        body: 'Gunakan tab lain bila ingin kembali ke Target Harian atau menulis Catatan & Rekap.',
      },
      {
        target: '.ic-progress-card',
        title: 'Saring jenis pustaka',
        body: 'Filter daftar antara Murottal, Podcast, atau Buku Bacaan sesuai yang ingin Mama simak hari ini.',
      },
      {
        target: '.ic-lib-list',
        title: 'Tandai selesai atau dengarkan',
        body: 'Centang materi yang sudah selesai disimak dan ketuk tautan untuk langsung mencari atau mendengarkannya.',
      },
    ],
    faq: ISLAMIC_FAQ,
  },
  'islamic-companion:journal': {
    title: 'Catatan & Jurnal Bumil',
    intro: 'Tulis perasaan harian, rasa syukur, dan doa khusus untuk Si Kecil lalu cetak atau kirim rekapnya.',
    steps: [
      {
        target: '.ic-tabs',
        title: 'Sedang di tab Catatan & Rekap',
        body: 'Tempat menyimpan jurnal kehamilan Mama per trimester lengkap dengan ekspor PDF atau WA.',
      },
      {
        target: '.ic-journal-form',
        title: 'Tulis perasaan & catatan hari ini',
        body: 'Pilih suasana hati, isi kolom "Catatan Hari Ini" (wajib), tambahkan syukur/doa bila ingin, lalu simpan.',
      },
      {
        target: '.ic-journal-list',
        title: 'Baca ulang & cetak rekap jurnal',
        body: 'Semua catatan tersimpan berurutan di bawah sini dan dapat dicetak PDF atau dibagikan ke WhatsApp Papa.',
      },
    ],
    faq: ISLAMIC_FAQ,
  },
};
