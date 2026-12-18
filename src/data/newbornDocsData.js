/**
 * Indonesian Newborn Administrative Documents Step-by-Step Guide
 * Order: SKL -> BPJS Bayi (Max 28 Days!) -> Update KK -> Akta Kelahiran -> KIA & Tunjangan
 */

export const NEWBORN_DOC_STEPS = [
  {
    id: 'doc-skl',
    stepNumber: 1,
    deadlineLabel: 'Hari ke-1 sampai ke-3 (Sebelum pulang RS/Bidan)',
    urgent: false,
    title: 'Surat Keterangan Lahir (SKL) Asli',
    channel: 'Bagian Administrasi RS / Klinik / Bidan',
    cost: 'Gratis (bagian layanan persalinan)',
    requirements: [
      'KTP asli & fotokopi Suami dan Istri',
      'Kartu Keluarga (KK) & Buku Nikah / Akta Perkawinan',
      'Pastikan ejaan nama Ibu, Ayah, tanggal, jam lahir, berat, dan panjang bayi 100% sesuai sebelum keluar RS',
    ],
    tip: 'Foto dan scan SKL asli di HP Papa begitu diterima sebagai cadangan.',
  },
  {
    id: 'doc-bpjs',
    stepNumber: 2,
    deadlineLabel: 'WAJIB Maksimal 28 Hari Sejak Bayi Lahir!',
    urgent: true,
    title: 'Daftar BPJS Kesehatan Bayi Baru Lahir',
    channel: 'Aplikasi Mobile JKN / Layanan WA PANDAWA (0811-8165-165) / Kantor BPJS',
    cost: 'Iuran sesuai segmen (PPU perusahaan ditanggung hingga anak ke-3)',
    requirements: [
      'Kartu BPJS Kesehatan Ibu yang aktif (iuran tidak menunggak)',
      'Surat Keterangan Lahir (SKL) asli dari RS/Bidan',
      'Kartu Keluarga (KK) orang tua',
      'Segera perbarui data nama & NIK bayi setelah KK baru terbit (maksimal 3 bulan)',
    ],
    tip: 'Jika lewat dari 28 hari, kepesertaan bayi dapat dikenai masa tunggu/denda layanan rawat inap. Urus di minggu pertama ya Pa!',
  },
  {
    id: 'doc-kk',
    stepNumber: 3,
    deadlineLabel: 'Minggu ke-1 sampai ke-2',
    urgent: false,
    title: 'Pembaruan Kartu Keluarga (KK) & NIK Bayi',
    channel: 'Dinas Dukcapil setempat / Layanan Online Disdukcapil Kota/Kabupaten (atau layanan terpadu RS)',
    cost: 'Gratis (UU Adminduk)',
    requirements: [
      'Formulir F-2.01 (Pelaporan Pencatatan Sipil)',
      'Surat Keterangan Lahir (SKL) asli',
      'Kartu Keluarga (KK) asli lama',
      'KTP Suami & Istri serta Buku Nikah / Akta Perkawinan (fotokopi legalisir / scan asli)',
    ],
    tip: 'Banyak RSIA & Disdukcapil sekarang menyediakan paket "3-in-1" (KK Baru + Akta Kelahiran + KIA sekaligus). Tanyakan ke administrasi RS saat rawat inap!',
  },
  {
    id: 'doc-akta',
    stepNumber: 4,
    deadlineLabel: 'Maksimal 60 Hari Sejak Lahir',
    urgent: false,
    title: 'Akta Kelahiran Bayi',
    channel: 'Disdukcapil / Cetak Mandiri PDF bertanda tangan elektronik (TTE)',
    cost: 'Gratis',
    requirements: [
      'SKL asli dari RS/Bidan',
      'Buku Nikah / Kutipan Akta Perkawinan orang tua',
      'KK & KTP kedua orang tua',
      'Fotokopi KTP 2 orang saksi (bisa keluarga/kerabat)',
    ],
    tip: 'Akta kelahiran modern dikirim dalam format PDF QR-Code TTE yang bisa dicetak sendiri di kertas HVS A4 80 gram kapan saja.',
  },
  {
    id: 'doc-kia-kantor',
    stepNumber: 5,
    deadlineLabel: 'Bulan ke-1',
    urgent: false,
    title: 'KIA, Tunjangan Kantor / Asuransi Swasta & Aqiqah',
    channel: 'Disdukcapil (KIA) & HRD Kantor / Polis Asuransi',
    cost: 'KIA Gratis',
    requirements: [
      'Pengajuan Kartu Identitas Anak (KIA) memakai KK & Akta baru (usia 0-5 tahun belum perlu pas foto)',
      'Laporkan kelahiran ke HRD kantor untuk penambahan tanggungan BPJS PPU / tunjangan anak / pajak PTKP',
      'Persiapkan Aqiqah (dianjurkan hari ke-7, ke-14, atau ke-21 sesuai kemampuan keluarga)',
    ],
    tip: 'Simpan seluruh PDF (SKL, KK baru, Akta, Kartu BPJS bayi) dalam satu folder khusus di HP Mama & Papa.',
  },
];
