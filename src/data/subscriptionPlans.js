/**
 * Authoritative frontend plan catalog for Sahabat Bumil.
 * Actual checkout amounts are strictly enforced server-side in Supabase Edge Functions.
 */

export const TRIAL_DURATION_DAYS = 30;
export const TRIAL_BANNER_THRESHOLD_DAYS = 7;

export const SUBSCRIPTION_PLANS = [
  {
    code: 'pregnancy_pass_12m',
    name: 'Paket 1 Kehamilan',
    shortName: '1 Kehamilan',
    badge: 'Bayar Sekali',
    recommended: false,
    price: 59000,
    periodLabel: 'untuk 12 bulan (Hamil s/d Nifas)',
    subtitle: 'Pas untuk menemani 1 perjalanan kehamilan lengkap hingga masa nifas & bayi baru lahir.',
    features: [
      'Akses penuh semua 25+ modul Mama, Papa & Si Kecil selama 12 bulan',
      'Sinkronisasi cloud Supabase & akses multi-perangkat (HP Mama & Papa)',
      '43+ panduan artikel Mama, Ayah & Bayi + Cek Aman Bumil',
      'Yoga Prenatal, Pengingat Suplemen, Tas RS & Scan USG AI',
      'Sekali bayar tanpa auto-debit atau biaya langganan berulang',
    ],
  },
  {
    code: 'lifetime',
    name: 'Paket Seumur Hidup',
    shortName: 'Seumur Hidup',
    badge: 'Paling Hemat',
    recommended: true,
    price: 99000,
    periodLabel: 'bayar sekali, aktif selamanya',
    subtitle: 'Hemat lebih banyak untuk multi-kehamilan (Anak ke-1, ke-2, dst.) dan semua fitur baru di masa depan.',
    features: [
      'Semua fitur Paket 1 Kehamilan — aktif selamanya tanpa batas waktu',
      'Multi-Kehamilan tanpa batas (catat Anak ke-1, ke-2, ke-3 dalam 1 akun)',
      'Bebas semua pembaruan fitur, artikel, dan tema premium di masa depan',
      'Cadangan cloud Supabase & Album Kenangan USG jangka panjang',
      'Bayar 1 kali saja — selisih Rp 40rb untuk manfaat seumur hidup',
    ],
  },
];

export const PAYMENT_METHODS_LIST = [
  'QRIS',
  'GoPay',
  'OVO',
  'DANA',
  'ShopeePay',
  'VA BCA / Mandiri / BNI / BRI',
];

export const BILLING_FAQ = [
  {
    q: 'Apakah uji coba 30 hari butuh kartu kredit atau langsung memotong saldo?',
    a: 'Tidak sama sekali. Setiap akun baru otomatis mendapat 30 hari akses penuh gratis. Tidak ada auto-debit; Mama hanya membayar jika memilih mengaktifkan paket.',
  },
  {
    q: 'Bagaimana nasib catatan USG & kesehatan jika masa uji coba 30 hari habis?',
    a: 'Data Mama tidak akan pernah dihapus. Setelah masa coba habis, Mama tetap bisa melihat ringkasan, mengekspor PDF/JSON di menu Profil, dan mengakses info darurat IGD kapan saja.',
  },
  {
    q: 'Berapa lama paket langsung aktif setelah bayar via Midtrans?',
    a: 'Biasanya aktif otomatis dalam 2–10 detik setelah pembayaran QRIS, E-Wallet, atau Virtual Account berhasil. Jika belum berubah, ketuk tombol "Cek Status Pembayaran".',
  },
  {
    q: 'Kalau sekarang ambil Paket 1 Kehamilan, bisa upgrade ke Seumur Hidup nanti?',
    a: 'Bisa kapan saja dari halaman Paket & Langganan. Begitu Paket Seumur Hidup aktif, masa berlaku akun otomatis berubah menjadi permanen.',
  },
];

export function formatRupiah(amount) {
  const num = Number(amount) || 0;
  return `Rp ${num.toLocaleString('id-ID')}`;
}

export function getPlanByCode(code) {
  return SUBSCRIPTION_PLANS.find((p) => p.code === code) || null;
}

export function getPlanDisplayName(planCode, accessState) {
  if (accessState === 'lifetime' || planCode === 'lifetime') return 'Paket Seumur Hidup';
  if (planCode === 'pregnancy_pass_12m') return 'Paket 1 Kehamilan (12 Bln)';
  if (accessState === 'trialing') return 'Uji Coba Gratis 30 Hari';
  if (accessState === 'expired') return 'Masa Uji Coba Berakhir';
  return 'Uji Coba Gratis 30 Hari';
}
