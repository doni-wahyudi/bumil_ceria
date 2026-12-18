export const PREP_TUTORIALS = {
  'lab-vaccines': {
    title: 'Tes Lab & Vaksin',
    intro: 'Mencatat tes lab dan vaksin kehamilan yang sudah dan belum dilakukan, supaya tidak ada yang terlewat.',
    steps: [
      {
        target: '.lv-summary',
        title: 'Progres skrining & kirim WA',
        body: 'Pantau jumlah tes lab/vaksin yang sudah selesai di sini, lalu tekan "Kirim ke WA" bila ingin membagikan rekapnya.',
      },
      {
        target: '.lv-tabs',
        title: 'Saring per trimester atau vaksin',
        body: 'Ketuk Trimester 1, 2, 3, atau Vaksin Ibu untuk fokus pada pemeriksaan yang sesuai usia kehamilan Mama.',
      },
      {
        target: '.lv-check',
        title: 'Centang tes yang sudah dijalani',
        body: 'Ketuk lingkaran di kiri kartu untuk menandai tes sudah selesai dilakukan. Ketuk lagi untuk membatalkan.',
      },
      {
        target: '.lv-expand-btn',
        title: 'Buka detail & catat angka hasil',
        body: 'Ketuk panah di kanan kartu untuk melihat nilai normal, mitigasi, serta mencatat tanggal dan angka hasil lab.',
      },
    ],
    faq: [
      { q: 'Apakah ini diagnosis medis?', a: 'Bukan. Halaman ini hanya pencatat dan pengingat. Hasil tes tetap perlu dibaca dokter atau bidan.' },
      { q: 'Bagaimana membatalkan atau mengubah catatan?', a: 'Ketuk lagi lingkaran centang untuk membatalkan selesai. Isian tanggal, status, dan catatan bisa diubah kapan saja di detail kartu.' },
      { q: 'Apa arti "Perlu Tindak Lanjut Dokter"?', a: 'Itu pilihan di "Status Hasil" untuk menandai hasil yang perlu dibahas dengan dokter. Kartu akan diberi tanda peringatan.' },
      { q: 'Di mana data disimpan?', a: 'Data tersimpan di perangkat ini, terpisah untuk tiap kehamilan. Ganti HP atau hapus data browser bisa membuat catatan hilang.' },
    ],
  },
  'checkup-prep': {
    title: 'Siap Kontrol Dokter',
    intro: 'Mengatur jadwal kontrol dan merangkum data penting supaya siap dibawa ke ruang periksa.',
    steps: [
      {
        target: '.cp-form',
        title: 'Jadwalkan kontrol berikutnya',
        body: 'Isi tanggal, jam, dokter/bidan, dan RS di kartu ini, lalu tekan "Simpan Jadwal" agar hitung mundur aktif.',
      },
      {
        target: '.cp-actions',
        title: 'Simpan ke kalender HP (.ics)',
        body: 'Setelah tanggal diisi, ketuk "Simpan ke Kalender HP (.ics)" supaya ponsel memberi pengingat sebelum hari kontrol.',
      },
      {
        target: '.cp-brief-grid',
        title: 'Ringkasan siap masuk ruang dokter',
        body: 'Data terakhir dari Tensi, Berat, USG, Keluhan, dan Tes Lab otomatis dirangkum di sini. Bisa dicetak PDF atau kirim WA.',
      },
      {
        target: '.cp-q-form',
        title: 'Catat daftar pertanyaan',
        body: 'Ketik hal yang ingin ditanyakan ke dokter lalu tekan "Tambah". Ketuk pertanyaan saat sudah dijawab di ruang periksa.',
      },
    ],
    faq: [
      { q: 'Dari mana isi ringkasan berasal?', a: 'Otomatis dari data yang sudah kamu catat di fitur lain, seperti Tensi & IMT, USG & AI, keluhan, suplemen, dan Tes Lab. Kalau kosong, isi dulu di fitur tersebut.' },
      { q: 'Apakah ringkasan ini diagnosis?', a: 'Bukan. Ringkasan hanya merangkum catatanmu agar mudah dibacakan ke dokter atau bidan.' },
      { q: 'Cetak PDF tidak muncul, kenapa?', a: 'Browser mungkin memblokir pop-up. Izinkan pop-up untuk situs ini lalu coba lagi.' },
      { q: 'Di mana data disimpan?', a: 'Jadwal kontrol tersimpan di perangkat ini untuk kehamilan yang aktif. Data lain mengikuti tempat penyimpanan fitur asalnya.' },
    ],
  },
  'emergency-ready': {
    title: 'Siaga Berangkat Lahiran',
    intro: 'Satu layar berisi tombol cepat menuju RS, checklist sebelum berangkat, dan tanda bahaya untuk Papa.',
    steps: [
      {
        target: '.em-dest',
        title: 'Cek RS tujuan utama',
        body: 'Nama dan alamat RS tujuan tampil otomatis dari Profil atau daftar faskes favorit Papa & Mama.',
      },
      {
        target: '.em-action-grid',
        title: 'Tombol darurat 1-tap untuk Papa',
        body: 'Langsung buka rute Google Maps, telepon IGD, kirim kabar WA ke keluarga, atau jalankan Timer Kontraksi 5-1-1.',
      },
      {
        target: '.em-grab-list',
        title: 'Cek cepat sebelum jalan',
        body: 'Centang 5 barang paling krusial (Buku KIA, KTP/BPJS, tas bersalin, charger) tepat sebelum masuk mobil.',
      },
      {
        target: '.em-p4k-grid',
        title: 'Data penting P4K & pendonor',
        body: 'Golongan darah dan calon pendonor dari Profil tampil siap baca saat petugas IGD memintanya.',
      },
      {
        target: '.em-signs-list',
        title: 'Sinyal harus segera ke IGD',
        body: 'Kenali daftar tanda bahaya ini agar Papa dan Mama tidak menunda berangkat bila salah satunya muncul.',
      },
    ],
    faq: [
      { q: 'Bagaimana mengubah RS tujuan atau data P4K?', a: 'Ubah di Profil. Kalau tertulis "Belum diisi di Profil", lengkapi golongan darah dan calon pendonor di sana.' },
      { q: 'Apakah checklist tersimpan?', a: 'Tidak. Centang "Cek Cepat Sebelum Berangkat" hanya berlaku selama halaman terbuka dan kembali kosong saat dibuka lagi.' },
      { q: 'Apakah daftar tanda bahaya ini diagnosis?', a: 'Bukan. Itu panduan umum kapan perlu segera ke IGD. Kalau ragu, langsung hubungi tenaga kesehatan atau datang ke IGD.' },
      { q: 'Tombol telepon tidak muncul, kenapa?', a: 'Tombol hanya tampil kalau ada nomor telepon faskes. Tambahkan faskes dengan nomor teleponnya agar tombolnya muncul.' },
    ],
  },
  'newborn-shopping': {
    title: 'Belanja Newborn & Budget',
    intro: 'Daftar belanja kebutuhan bayi baru lahir dengan pembeda wajib dan opsional, plus pemantau anggaran.',
    steps: [
      {
        target: '.ns-budget',
        title: 'Pantau total estimasi & tabungan',
        body: 'Isi dana tabungan belanja di sini untuk melihat persentase kecukupan terhadap daftar barang wajib.',
      },
      {
        target: '.ns-filters',
        title: 'Saring Wajib vs Bisa Nanti',
        body: 'Gunakan filter prioritas dan kategori (Pakaian, Mandi, Tidur, Menyusui) agar belanja fokus ke barang terpenting dulu.',
      },
      {
        target: '.ns-item',
        title: 'Centang terbeli & sesuaikan harga',
        body: 'Ketuk lingkaran di kiri saat barang sudah dibeli, dan ubah nominal harga sesuai harga toko agar total selalu akurat.',
      },
      {
        target: '.ns-budget__foot',
        title: 'Tambah barang atau kirim WA',
        body: 'Tambahkan item belanja pribadi atau kirim daftar barang wajib yang belum dibeli langsung ke WhatsApp pasangan.',
      },
    ],
    faq: [
      { q: 'Bisakah menghapus barang?', a: 'Hanya barang yang kamu tambahkan sendiri, lewat ikon tempat sampah. Barang bawaan tidak bisa dihapus, tapi bisa kamu biarkan belum dibeli atau pakai filter "Bisa Nanti".' },
      { q: 'Apakah harga yang tampil pasti?', a: 'Itu hanya perkiraan awal. Kamu bebas mengubahnya sesuai harga di tokomu.' },
      { q: 'Apa gunanya "Kirim WA"?', a: 'Mengirim ringkasan progres, total estimasi, tabungan, dan daftar barang wajib yang belum dibeli lewat WhatsApp.' },
      { q: 'Di mana data disimpan?', a: 'Tersimpan di perangkat ini, terpisah untuk tiap kehamilan. Data tidak otomatis pindah ke HP lain.' },
    ],
  },
  'newborn-docs': {
    title: 'Dokumen Bayi Baru Lahir',
    intro: 'Checklist urutan mengurus dokumen bayi, seperti SKL, BPJS, KK, akta, dan KIA.',
    steps: [
      {
        target: '.nd-summary',
        title: 'Progres dokumen & kirim WA',
        body: 'Lihat persentase berkas yang sudah tuntas di sini. Papa bisa langsung membagikan daftarnya lewat tombol "Kirim WA".',
      },
      {
        target: '.nd-card',
        title: 'Ikuti urutan kartu bernomor',
        body: 'Kerjakan urusan berkas berurutan mulai dari SKL RS, pendaftaran BPJS (batas 28 hari), KK, Akta Kelahiran, hingga KIA.',
      },
      {
        target: '.nd-check',
        title: 'Tandai langkah yang selesai',
        body: 'Ketuk lingkaran bernomor di kiri kartu saat berkas selesai diurus. Ketuk lagi bila ingin membatalkan.',
      },
      {
        target: '.nd-req',
        title: 'Cek syarat berkas & tips Papa',
        body: 'Siapkan dokumen persyaratan yang tercantum sebelum berangkat ke RS, BPJS, atau Dukcapil agar tidak bolak-balik.',
      },
    ],
    faq: [
      { q: 'Hitung mundur BPJS tidak muncul, kenapa?', a: 'Hitung mundur butuh tanggal lahir yang tercatat di data pasca persalinan. Peringatan juga hilang setelah langkah BPJS ditandai selesai.' },
      { q: 'Apakah syarat dan biaya selalu sama?', a: 'Itu panduan umum. Aturan bisa berbeda tiap daerah, jadi konfirmasi ke kantor atau layanan terkait.' },
      { q: 'Bagaimana mengubah centang?', a: 'Ketuk lagi lingkaran di kartu yang sama untuk membatalkan tanda selesai.' },
      { q: 'Di mana data disimpan?', a: 'Centang tersimpan di perangkat ini, terpisah untuk tiap kehamilan.' },
    ],
  },
  'memory-album': {
    title: 'Album Perut & USG',
    intro: 'Menyimpan foto perut, foto USG, dan momen keluarga selama hamil, lalu mencetaknya jadi buku kenangan.',
    steps: [
      {
        target: '.ma-toolbar__actions button:first-child',
        title: 'Unggah foto momen pertama',
        body: 'Ketuk "Tambah Foto Momen" untuk memilih foto perut, printout USG, atau momen keluarga dari galeri atau kamera.',
      },
      {
        target: '.ma-pill-row',
        title: 'Saring jenis koleksi foto',
        body: 'Filter koleksi berdasarkan Semua Momen, Foto Perut, Foto USG, atau Momen Keluarga agar mudah dilihat ulang.',
      },
      {
        target: '.ma-grid, .ma-empty',
        title: 'Kelola galeri kenangan',
        body: 'Foto yang disimpan tersusun berurutan lengkap dengan usia minggu dan cerita kecilnya. Hapus kapan saja lewat ikon sampah.',
      },
      {
        target: '.ma-toolbar__actions button:last-child',
        title: 'Cetak jadi Buku Kenangan PDF',
        body: 'Setelah ada minimal 1 foto tersimpan, ketuk "Cetak Buku PDF" untuk membuat buku kenangan kehamilan siap cetak.',
      },
    ],
    faq: [
      { q: 'Di mana foto disimpan?', a: 'Di penyimpanan browser perangkat ini (offline) dan tidak diunggah ke server oleh halaman ini. Hapus data browser atau ganti HP bisa membuat foto hilang.' },
      { q: 'Bagaimana menghapus foto?', a: 'Ketuk ikon tempat sampah di pojok foto. Foto langsung terhapus.' },
      { q: 'Apakah ukuran foto dikecilkan?', a: 'Ya, foto dikompres otomatis agar hemat ruang, jadi kualitasnya sedikit lebih rendah dari aslinya.' },
      { q: 'Cetak PDF tidak terbuka, kenapa?', a: 'Browser mungkin memblokir pop-up. Izinkan pop-up untuk situs ini lalu coba lagi.' },
    ],
  },
};
