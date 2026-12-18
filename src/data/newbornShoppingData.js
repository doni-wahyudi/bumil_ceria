/**
 * Indonesian Newborn Shopping Essentials (Wajib vs Opsional) & Realistic IDR Budget Guide
 */

export const SHOPPING_CATEGORIES = [
  { id: 'all', label: 'Semua' },
  { id: 'pakaian', label: 'Pakaian & Tidur' },
  { id: 'mandi', label: 'Mandi & Popok' },
  { id: 'asi', label: 'Menyusui & ASI' },
  { id: 'jalan', label: 'Gendong & Jalan' },
];

export const DEFAULT_NEWBORN_ITEMS = [
  // Pakaian & Tidur
  { id: 'nb-baju-pendek', name: 'Setelan Baju Kancing Depan & Celana Newborn', category: 'pakaian', priority: 'wajib', qty: '6 - 8 setel', estPrice: 240000, tip: 'Pilih bahan katun SNI lembut; jangan terlalu banyak ukuran NB karena bayi cepat membesar.' },
  { id: 'nb-bedong', name: 'Kain Bedong Katun / Muslin Lembut', category: 'pakaian', priority: 'wajib', qty: '6 lembar', estPrice: 150000, tip: 'Bisa dipakai juga sebagai selimut tipis, alas ganti, atau penutup menyusui.' },
  { id: 'nb-sarung', name: 'Topi, Sarung Tangan & Kaos Kaki Bayi', category: 'pakaian', priority: 'wajib', qty: '4 set', estPrice: 60000, tip: 'Karet pergelangan pilih yang lembut agar tidak membekas di kulit bayi.' },
  { id: 'nb-perlak', name: 'Perlak Tahan Air & Alas Ompol', category: 'pakaian', priority: 'wajib', qty: '2 lembar', estPrice: 90000, tip: 'Wajib untuk ganti popok dan alas setelah mandi.' },
  { id: 'nb-kasur', name: 'Kasur Datar Padat / Kelambu Lipat', category: 'pakaian', priority: 'wajib', qty: '1 set', estPrice: 280000, tip: 'Permukaan tidur bayi harus datar dan rata (hindari terlalu banyak bantal empuk di sekitar wajah bayi).' },
  { id: 'nb-boks', name: 'Baby Box / Crib Kayu', category: 'pakaian', priority: 'opsional', qty: '1 unit', estPrice: 1200000, tip: 'Bisa menyewa dulu atau menunda hingga melihat kebiasaan tidur bayi di bulan pertama.' },

  // Mandi & Popok
  { id: 'nb-popok', name: 'Popok Sekali Pakai Newborn (NB) / Popok Kain', category: 'mandi', priority: 'wajib', qty: '2 pack NB', estPrice: 150000, tip: 'Jangan stok ukuran NB berlebihan; begitu BB > 4 kg langsung naik ke ukuran S.' },
  { id: 'nb-kapas', name: 'Kapas Bulat & Tisu Basah Non-Alkohol / Non-Parfum', category: 'mandi', priority: 'wajib', qty: '3 pack', estPrice: 65000, tip: 'Untuk bayi baru lahir, bersihkan area popok dengan kapas air hangat paling ramah kulit.' },
  { id: 'nb-bak', name: 'Bak Mandi Bayi + Handuk Microfiber Lembut', category: 'mandi', priority: 'wajib', qty: '1 bak + 2 handuk', estPrice: 185000, tip: 'Pilih bak mandi berbahan kokoh anti-slip dan mudah dibersihkan.' },
  { id: 'nb-sabun', name: 'Sabun & Sampo Bayi Hypoallergenic + Minyak Telon', category: 'mandi', priority: 'wajib', qty: '1 paket', estPrice: 110000, tip: 'Pilih formula bebas SLS/paraben, plus krim ruam popok (zinc oxide).' },
  { id: 'nb-termometer', name: 'Termometer Digital & Gunting Kuku Bayi', category: 'mandi', priority: 'wajib', qty: '1 set', estPrice: 95000, tip: 'Termometer digital ketiak/telinga sangat penting untuk pantau suhu pasca imunisasi.' },
  { id: 'nb-sterilizer', name: 'UV Sterilizer / Bottle Warmer', category: 'mandi', priority: 'opsional', qty: '1 unit', estPrice: 650000, tip: 'Jika menyusui langsung (DBF), merebus botol atau memakai sterilizer uap biasa sudah sangat cukup.' },

  // Menyusui & ASI
  { id: 'nb-bra', name: 'Bra Menyusui & Breast Pad (Penyerap ASI)', category: 'asi', priority: 'wajib', qty: '3 bra + 1 box', estPrice: 190000, tip: 'Pilih bra tanpa kawat dengan bukaan depan yang nyaman dipakai 24 jam.' },
  { id: 'nb-nipple', name: 'Nipple Cream (Lanolin Aman Bayi)', category: 'asi', priority: 'wajib', qty: '1 tube', estPrice: 95000, tip: 'Sangat membantu meredakan puting lecet di minggu pertama belajar pelekatan ASI.' },
  { id: 'nb-pompa', name: 'Pompa ASI + Kantong ASI + Cooler Bag', category: 'asi', priority: 'opsional', qty: '1 set', estPrice: 550000, tip: 'Wajib untuk Mama bekerja; bagi ibu di rumah bisa menunggu kebutuhan setelah ASI lancar (hari ke-4+).' },
  { id: 'nb-bantal-asi', name: 'Bantal Menyusui', category: 'asi', priority: 'opsional', qty: '1 buah', estPrice: 140000, tip: 'Bisa diganti sementara dengan bantal biasa, namun sangat nyaman mengurangi pegal bahu.' },

  // Gendong & Jalan
  { id: 'nb-gendongan', name: 'Gendongan M-Shape Ergonomis / Jarik / Geos', category: 'jalan', priority: 'wajib', qty: '1 buah', estPrice: 220000, tip: 'Pastikan menopang leher bayi dan posisi kaki membentuk huruf M (bukan menggantung lurus).' },
  { id: 'nb-diaper-bag', name: 'Tas Popok / Diaper Bag Kontrol Bayi', category: 'jalan', priority: 'wajib', qty: '1 buah', estPrice: 160000, tip: 'Bisa memakai ransel bersih yang sudah ada di rumah dengan organizer dalam.' },
  { id: 'nb-stroller', name: 'Stroller Ringan / Infant Car Seat', category: 'jalan', priority: 'opsional', qty: '1 unit', estPrice: 1350000, tip: 'Car seat sangat disarankan bila sering naik mobil; stroller bisa dibeli atau disewa sesuai kebutuhan.' },
];

export function formatIDR(amount) {
  const num = Number(amount) || 0;
  return `Rp${Math.round(num).toLocaleString('id-ID')}`;
}
