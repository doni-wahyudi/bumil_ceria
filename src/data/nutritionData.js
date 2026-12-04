/**
 * Comprehensive Nutrition & Myth Buster Data for Indonesian Expectant Parents
 * Written with warm, encouraging, reassuring tone.
 */

export const TRIMESTER_NUTRITION_GUIDE = {
  1: {
    title: 'Pola Makan Trimester 1: Pelan-Pelan, Porsi Kecil & Ramah Mual',
    calorieDelta: '+180 kkal / hari (utamakan kualitas yang nyaman di perut)',
    pattern:
      'Tidak perlu memaksa makan dalam porsi besar ya Ma. Coba makan 5-6 kali dalam porsi kecil, pilih hidangan hangat atau kering (biskuit gandum, roti panggang, sup bening), dan hindari aroma tajam yang memicu mual.',
    focusNutrients: 'Asam Folat, Vitamin B6, Kolin, dan cairan yang diminum sedikit demi sedikit',
  },
  2: {
    title: 'Pola Makan Trimester 2: Menguatkan Tulang, Darah & Otak Si Kecil',
    calorieDelta: '+300 kkal / hari (setara 1 mangkuk oatmeal + telur rebus)',
    pattern:
      'Saat selera makan mulai kembali, ini waktu menyenangkan untuk memperkaya piring Mama dengan protein, sayuran hijau, dan sumber kalsium.',
    focusNutrients: 'Protein berkualitas, Zat Besi, Kalsium, Vitamin D, dan DHA / Omega-3',
  },
  3: {
    title: 'Pola Makan Trimester 3: Padat Gizi, Nyaman di Lambung & Penuh Energi',
    calorieDelta: '+300 s/d +450 kkal / hari',
    pattern:
      'Karena si Kecil makin besar, makan dalam porsi sedang tapi padat gizi akan terasa lebih lega di lambung. Beri jeda sejenak sebelum berbaring, dan nikmati kurma mulai Minggu 36 sebagai tabungan energi.',
    focusNutrients: 'Zat Besi (siaga persalinan), Kalsium, DHA (puncak otak), Serat & Cairan',
  },
};

export function getTrimesterNutritionGuide(trimesterNumber = 1) {
  return TRIMESTER_NUTRITION_GUIDE[trimesterNumber] || TRIMESTER_NUTRITION_GUIDE[1];
}

export const BALANCED_PLATE = {
  title: 'Isi Piringku Ibu Hamil (Standar Kemenkes RI)',
  description: 'Panduan santai menata porsi gizi seimbang agar Mama tetap bertenaga dan si Kecil tumbuh optimal.',
  portions: [
    {
      label: 'Makanan Pokok (Karbohidrat)',
      fraction: '1/3 Piring',
      emoji: '🍚',
      color: '#E0A96D',
      examples: 'Nasi putih/merah, ubi jalar, kentang rebus, oatmeal, jagung manis',
      tips: 'Karbohidrat berserat membantu menjaga energi tetap stabil dan membuat pencernaan Mama lebih nyaman.',
    },
    {
      label: 'Sayuran Aneka Warna',
      fraction: '1/3 Piring',
      emoji: '🥦',
      color: '#7EAEB2',
      examples: 'Bayam, daun katuk, brokoli, labu siam, wortel, kangkung matang',
      tips: 'Sayuran hijau tua kaya asam folat dan zat besi alami yang baik bagi sel darah merah Mama dan janin.',
    },
    {
      label: 'Lauk Hewani & Nabati (Protein)',
      fraction: '1/6 Piring',
      emoji: '🐟',
      color: '#E8A0BF',
      examples: 'Telur ayam rebus matang, ikan kembung, tempe, tahu, dada ayam, daging sapi tanpa lemak',
      tips: 'Protein menjadi bahan bangun istimewa untuk jaringan tubuh, plasenta, dan sel otak buah hati.',
    },
    {
      label: 'Buah-buahan Segar',
      fraction: '1/6 Piring',
      emoji: '🍎',
      color: '#F2C97E',
      examples: 'Pepaya matang, pisang ambon, jeruk manis, alpukat, apel',
      tips: 'Segar dan kaya vitamin C yang membantu tubuh menyerap zat besi lebih baik sekaligus menyegarkan mulut.',
    },
  ],
};

export const LOCAL_SUPERFOODS = [
  {
    id: 'sf_ikan_kembung',
    name: 'Ikan Kembung',
    badge: 'Kaya DHA & Omega-3',
    bestTrimesters: [2, 3],
    emoji: '🐟',
    desc: 'Ikan lokal yang lezat, terjangkau, dan kaya Omega-3 serta DHA yang bahkan setara atau melebihi salmon.',
    benefit: 'Menemani pertumbuhan jutaan sel saraf dan kecerdasan otak si Kecil, terutama pesat di TM 2 dan TM 3.',
  },
  {
    id: 'sf_tempe_tahu',
    name: 'Tempe & Tahu',
    badge: 'Protein & Kalsium Nabati',
    bestTrimesters: [2, 3],
    emoji: '🌱',
    desc: 'Protein fermentasi nabati yang hangat, ekonomis, dan lembut dicerna oleh lambung ibu hamil.',
    benefit: 'Mendukung pertumbuhan tulang dan gigi buah hati dengan kebaikan nutrisi nabati.',
  },
  {
    id: 'sf_bayam_katuk',
    name: 'Bayam & Daun Katuk',
    badge: 'Zat Besi & Asam Folat',
    bestTrimesters: [1, 2, 3],
    emoji: '🥬',
    desc: 'Sayuran hijau segar kaya asam folat dan zat besi alami yang membantu menjaga kebugaran Mama.',
    benefit: 'Baik sejak TM 1 untuk tabung saraf, menjaga stamina di TM 2-3, dan ikut menyiapkan kelancaran ASI.',
  },
  {
    id: 'sf_telur',
    name: 'Telur Ayam (Matang Sempurna)',
    badge: 'Kolin & Asam Amino Lengkap',
    bestTrimesters: [1, 2, 3],
    emoji: '🥚',
    desc: 'Pilihan praktis yang kaya nutrisi; kuning telurnya mengandung kolin yang sangat baik bagi perkembangan otak.',
    benefit: 'Melindungi pembentukan tabung saraf sejak TM 1 dan mendukung perkembangan kognitif si Kecil.',
  },
  {
    id: 'sf_alpukat',
    name: 'Buah Alpukat',
    badge: 'Folat, B6 & Lemak Sehat',
    bestTrimesters: [1, 2],
    emoji: '🥑',
    desc: 'Teksturnya lembut di perut, kaya asam folat serta vitamin B6 yang bersahabat saat morning sickness di TM 1.',
    benefit: 'Nyaman dinikmati saat mual dan kandungan kaliumnya ikut membantu mengurangi kram kaki.',
  },
  {
    id: 'sf_kurma',
    name: 'Buah Kurma',
    badge: 'Energi & Persiapan Lahir TM 3',
    bestTrimesters: [3],
    emoji: '🌴',
    desc: 'Manis alami dan kaya serat. Menikmati 4-6 butir per hari di akhir Trimester 3 (mulai Minggu 36, bila gula darah normal) baik untuk stamina persalinan.',
    benefit: 'Menjadi sumber energi lembut menjelang kontraksi sekaligus membantu pencernaan tetap lancar.',
  },
];

export const MEDICAL_RESTRICTIONS = [
  {
    id: 'res_raw_meat',
    title: 'Daging, Telur & Seafood Mentah / Setengah Matang',
    riskLevel: 'Sebaiknya Dihindari Dulu',
    emoji: '🥩',
    danger: 'Makanan yang belum matang sempurna berisiko membawa kuman seperti Toksoplasma, Salmonella, atau Listeria.',
    guide: 'Nikmati versi yang dimasak matang sempurna ya Ma: steak well done, sate matang merata, dan telur dengan kuning padat agar Mama makan dengan hati tenang.',
  },
  {
    id: 'res_unwashed_veggies',
    title: 'Lalapan & Sayuran Mentah yang Kurang Bersih',
    riskLevel: 'Perlu Kehati-hatian',
    emoji: '🥗',
    danger: 'Sisa tanah halus pada sayuran mentah kadang masih menyimpan kista Toksoplasma.',
    guide: 'Saat makan di luar, memilih sayur tumis atau rebus terasa lebih aman. Jika ingin lalapan di rumah, cuci bersih dulu di bawah air mengalir ya Ma.',
  },
  {
    id: 'res_high_mercury',
    title: 'Ikan Laut Dalam Tinggi Merkuri',
    riskLevel: 'Sebaiknya Dihindari Dulu',
    emoji: '🦈',
    danger: 'Kandungan merkuri tinggi kurang baik bagi perkembangan sistem saraf halus janin.',
    guide: 'Sebaiknya tunda dulu ikan hiu, todak, makerel raja, atau tuna besar. Sebagai gantinya, ikan kembung, salmon, lele, mujair, dan gurame lezat dan aman sekali dinikmati!',
  },
  {
    id: 'res_unpasteurized',
    title: 'Susu & Keju Tanpa Pasteurisasi',
    riskLevel: 'Sebaiknya Dihindari Dulu',
    emoji: '🥛',
    danger: 'Produk susu mentah yang belum dipasteurisasi berisiko mengandung bakteri Listeria.',
    guide: 'Cukup pastikan kemasan bertuliskan "Dipasteurisasi" atau "UHT" agar Mama bisa menikmati susu dan keju favorit dengan tenang.',
  },
  {
    id: 'res_excess_caffeine',
    title: 'Kafein Berlebihan (> 200 mg / hari)',
    riskLevel: 'Cukup Dibatasi',
    emoji: '☕',
    danger: 'Kafein berlebih dapat membuat jantung Mama dan si Kecil berdetak lebih cepat serta mengganggu istirahat.',
    guide: 'Kalau sedang kangen kopi atau teh, cukup batasi sekitar 1 cangkir kecil sehari (~150-200 ml) dan perhatikan juga kandungan kafein di teh pekat atau cokelat ya Ma.',
  },
  {
    id: 'res_unprescribed_meds',
    title: 'Obat Bebas & Jamu Kemasan Tanpa Arahan Dokter',
    riskLevel: 'Konsultasikan Dulu',
    emoji: '💊',
    danger: 'Sebagian zat aktif obat bebas atau jamu belum memiliki data keamanan yang pasti bagi janin.',
    guide: 'Bila Mama kurang enak badan, yuk tanyakan dulu ke bidan atau dokter kandungan sebelum minum obat/jamu agar Mama tenang dan si Kecil tetap terlindungi.',
  },
];

export const MYTHS_AND_FACTS = [
  {
    id: 'myth_1',
    myth: 'Makan buah nanas saat hamil bisa membahayakan kandungan?',
    isMyth: true,
    verdict: 'MITOS (Aman kok bila matang & porsi wajar)',
    explanation:
      'Nanas segar yang matang kaya vitamin C dan serat. Enzim bromelain hanya terkonsentrasi sangat banyak di bonggol nanas mentah (perlu makan 7-10 buah utuh sekaligus untuk berpengaruh). Menikmati beberapa potong nanas manis matang aman dan menyegarkan kok Ma.',
    tag: 'Buah & Makanan',
  },
  {
    id: 'myth_2',
    myth: 'Minum air es atau air dingin membuat ukuran bayi terlalu besar?',
    isMyth: true,
    verdict: 'MITOS (Air putih dingin aman & segar)',
    explanation:
      'Air putih dingin mengandung 0 kalori dan langsung menyesuaikan suhu tubuh saat masuk ke lambung. Yang perlu diperhatikan adalah gula tambahan pada minuman manis seperti sirup, teh manis, atau boba. Kalau air putih dingin membantu mengurangi mual Mama, silakan dinikmati ya!',
    tag: 'Minuman',
  },
  {
    id: 'myth_3',
    myth: 'Minum air kelapa muda bikin kulit bayi putih dan bersih saat lahir?',
    isMyth: true,
    verdict: 'MITOS (Tetapi tetap sangat menyegarkan & sehat)',
    explanation:
      'Warna kulit dan rambut bayi ditentukan secara alami oleh genetika Mama dan Papa. Meski begitu, air kelapa muda tetap pilihan alami yang sangat baik karena kaya elektrolit untuk membantu menjaga hidrasi dan kesegaran tubuh Mama.',
    tag: 'Minuman',
  },
  {
    id: 'myth_4',
    myth: 'Bentuk perut bulat tandanya perempuan, lancip tandanya laki-laki?',
    isMyth: true,
    verdict: 'MITOS',
    explanation:
      'Bentuk perut hamil dipengaruhi oleh postur tubuh, otot perut, volume ketuban, dan posisi nyaman si Kecil di dalam rahim. Cara paling akurat untuk mengintip jenis kelamin tetap lewat pemeriksaan USG bersama dokter mulai minggu ke-16 ke atas.',
    tag: 'Fisik & Penampilan',
  },
  {
    id: 'myth_5',
    myth: 'Ibu hamil harus makan porsi dua orang dewasa?',
    isMyth: true,
    verdict: 'MITOS (Fokus gizi berkualitas, bukan porsi berlipat)',
    explanation:
      'Mama tidak perlu memaksakan diri makan porsi dobel ya. Tambahan kalori yang dibutuhkan cukup ringan: sekitar +180 kkal di Trimester 1, +300 kkal di Trimester 2, dan +300 s/d +450 kkal di Trimester 3. Yang terpenting adalah makanan padat gizi yang membuat Mama nyaman.',
    tag: 'Pola Makan',
  },
  {
    id: 'myth_6',
    myth: 'Ibu hamil tidak boleh potong rambut atau menjahit pakaian?',
    isMyth: true,
    verdict: 'MITOS',
    explanation:
      'Ini hanyalah kepercayaan turun-temurun tanpa dampak medis pada janin. Jika potong rambut membuat Mama merasa lebih segar dan bahagia, silakan saja! Menjahit pun aman selama posisi duduk nyaman dan diselingi istirahat agar punggung tidak pegal.',
    tag: 'Budaya & Kebiasaan',
  },
];
