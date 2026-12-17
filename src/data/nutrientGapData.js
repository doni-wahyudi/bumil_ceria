/**
 * Pregnancy Micronutrient Targets, Indonesian Supplement Presets & Gap-Closing Food Engine
 * References: AKG Kemenkes RI (Permenkes No. 28/2019), WHO Antenatal Care, ACOG Nutrition During Pregnancy, NIH ODS.
 */

export const NUTRIENT_SPECS = [
  {
    id: 'calcium',
    name: 'Kalsium',
    unit: 'mg',
    targetByTrimester: { 1: 1000, 2: 1200, 3: 1200 },
    upperLimit: 2500,
    roleNote: 'Pembentukan tulang & gigi bayi serta menjaga kestabilan tekanan darah Mama.',
    supplementAdvice:
      'Tambah suplemen Kalsium (Laktat/Sitrat/Karbonat) maksimal 500 mg per kali minum agar terserap optimal, beri jeda minimal 2 jam dari Zat Besi/TTD.',
    foods: [
      { name: 'Susu UHT / Susu Bumil', portion: '1 gelas (250 ml)', amount: 300 },
      { name: 'Ikan teri nasi kering matang', portion: '2 sdm (25 g)', amount: 250 },
      { name: 'Yogurt plain rendah gula', portion: '1 cup (150 g)', amount: 200 },
      { name: 'Tahu putih / sutra', portion: '2 potong sedang (100 g)', amount: 150 },
      { name: 'Tempe matang', portion: '2 potong sedang (100 g)', amount: 110 },
      { name: 'Sayur bayam / brokoli rebus', portion: '1 mangkuk (100 g)', amount: 100 },
    ],
  },
  {
    id: 'iron',
    name: 'Zat Besi (Fe)',
    unit: 'mg',
    targetByTrimester: { 1: 27, 2: 36, 3: 36 },
    upperLimit: 65,
    ulNote: 'TTD Kemenkes (60 mg elemental) aman untuk pencegahan anemia; dosis di atas 65 mg hanya atas resep dokter.',
    roleNote: 'Mencegah anemia ibu hamil dan mengantar oksigen optimal untuk pertumbuhan berat janin.',
    supplementAdvice:
      'Konsumsi 1 tablet TTD Kemenkes (60 mg Fe) atau MMS (30 mg Fe) di malam hari bersama air putih / jus jeruk, jeda 2 jam dari teh, kopi, susu, dan kalsium.',
    foods: [
      { name: 'Hati ayam matang (maks 1x/minggu)', portion: '1 potong sedang (50 g)', amount: 4.5 },
      { name: 'Bayam matang + perasan jeruk', portion: '1 mangkuk (100 g)', amount: 3.5 },
      { name: 'Daging sapi tanpa lemak matang', portion: '1 potong (100 g)', amount: 3 },
      { name: 'Tempe matang', portion: '2 potong (100 g)', amount: 2.7 },
      { name: 'Telur ayam rebus matang', portion: '2 butir', amount: 1.8 },
    ],
  },
  {
    id: 'folate',
    name: 'Asam Folat (B9)',
    unit: 'mcg',
    targetByTrimester: { 1: 600, 2: 600, 3: 600 },
    upperLimit: 1000,
    ulNote: 'Batas 1.000 mcg/hari berlaku untuk Asam Folat sintetik dari suplemen (folat alami dari sayur/buah tidak dibatasi).',
    roleNote: 'Melindungi perkembangan tabung saraf dan pembentukan sel DNA janin.',
    supplementAdvice:
      'Pastikan suplemen prenatal atau TTD/MMS memuat minimal 400 mcg asam folat harian, lalu lengkapi 200 mcg sisanya dari sayuran hijau dan kacang-kacangan.',
    foods: [
      { name: 'Edamame / kacang hijau rebus', portion: '1/2 mangkuk (80 g)', amount: 160 },
      { name: 'Bayam / brokoli rebus', portion: '1 mangkuk (100 g)', amount: 145 },
      { name: 'Alpukat matang', portion: '1/2 buah sedang (100 g)', amount: 80 },
      { name: 'Jeruk manis segar', portion: '1 buah besar', amount: 55 },
      { name: 'Telur ayam rebus', portion: '2 butir', amount: 45 },
    ],
  },
  {
    id: 'vitD',
    name: 'Vitamin D (D3)',
    unit: 'IU',
    targetByTrimester: { 1: 600, 2: 600, 3: 600 },
    upperLimit: 4000,
    roleNote: 'Membantu penyerapan kalsium, kekuatan tulang janin, dan daya tahan tubuh Mama.',
    supplementAdvice:
      'Tambah Vitamin D3 400 sampai 1.000 IU diminum setelah sarapan, didukung berjemur pagi 10-15 menit (07.00-09.00).',
    foods: [
      { name: 'Ikan kembung / salmon matang', portion: '1 potong sedang (100 g)', amount: 360 },
      { name: 'Ikan sarden matang', portion: '1 porsi (85 g)', amount: 165 },
      { name: 'Susu fortifikasi Vitamin D', portion: '1 gelas (250 ml)', amount: 100 },
      { name: 'Kuning telur ayam matang', portion: '2 butir', amount: 80 },
    ],
  },
  {
    id: 'dha',
    name: 'DHA (Omega-3)',
    unit: 'mg',
    targetByTrimester: { 1: 200, 2: 300, 3: 300 },
    upperLimit: 2000,
    roleNote: 'Nutrisi utama penyusun jaringan otak dan retina mata si Kecil.',
    supplementAdvice:
      'Tambah kapsul Minyak Ikan murni / Algae DHA 200-300 mg saat makan siang (pilih yang bebas merkuri).',
    foods: [
      { name: 'Ikan kembung matang (rendah merkuri)', portion: '1 ekor sedang (100 g)', amount: 600 },
      { name: 'Ikan sarden matang', portion: '1 porsi (85 g)', amount: 400 },
      { name: 'Telur ayam Omega-3 matang', portion: '2 butir', amount: 120 },
      { name: 'Ikan lele / patin matang', portion: '1 ekor sedang (100 g)', amount: 100 },
    ],
  },
  {
    id: 'iodine',
    name: 'Yodium',
    unit: 'mcg',
    targetByTrimester: { 1: 220, 2: 220, 3: 220 },
    upperLimit: 1100,
    roleNote: 'Mendukung hormon tiroid Mama dan perkembangan kecerdasan otak janin.',
    supplementAdvice:
      'Gunakan garam beryodium untuk masakan harian dan pastikan multivitamin prenatal / MMS mengandung 150 mcg yodium.',
    foods: [
      { name: 'Garam beryodium dalam masakan', portion: '1/2 sdt per hari', amount: 110 },
      { name: 'Ikan laut matang (kembung/kakap)', portion: '1 potong (100 g)', amount: 75 },
      { name: 'Susu UHT / susu bumil', portion: '1 gelas (250 ml)', amount: 55 },
      { name: 'Telur ayam rebus', portion: '2 butir', amount: 50 },
    ],
  },
  {
    id: 'zinc',
    name: 'Zinc (Seng)',
    unit: 'mg',
    targetByTrimester: { 1: 11, 2: 11, 3: 11 },
    upperLimit: 40,
    roleNote: 'Mendukung pembelahan sel sehat, imun Mama, dan pertumbuhan jaringan janin.',
    supplementAdvice:
      'Umumnya sudah tercakup 8-15 mg dalam MMS / multivitamin prenatal tanpa perlu suplemen zinc tunggal terpisah.',
    foods: [
      { name: 'Daging sapi tanpa lemak matang', portion: '1 potong (100 g)', amount: 4.5 },
      { name: 'Daging ayam / telur matang', portion: '1 potong (100 g)', amount: 2 },
      { name: 'Kacang almond / mede panggang', portion: '1 genggam (30 g)', amount: 1.5 },
      { name: 'Tempe / tahu matang', portion: '2 potong (100 g)', amount: 1.5 },
    ],
  },
];

export const COMMON_SUPPLEMENT_PRESETS = [
  {
    presetId: 'ttd-kemenkes',
    productName: 'TTD Kemenkes (Tablet Tambah Darah)',
    servingDescription: '1 tablet/hari',
    dailyQty: 1,
    nutrients: { calcium: 0, iron: 60, folate: 400, vitD: 0, dha: 0, iodine: 0, zinc: 0, vitA: 0 },
  },
  {
    presetId: 'mms-kemenkes',
    productName: 'MMS Kemenkes (15 Mikronutrien)',
    servingDescription: '1 tablet/hari',
    dailyQty: 1,
    nutrients: { calcium: 0, iron: 30, folate: 400, vitD: 200, dha: 0, iodine: 150, zinc: 15, vitA: 2664 },
  },
  {
    presetId: 'folamil-genio',
    productName: 'Folamil Genio (Kapsul Lunak)',
    servingDescription: '1 kapsul/hari',
    dailyQty: 1,
    nutrients: { calcium: 200, iron: 30, folate: 1000, vitD: 400, dha: 40, iodine: 150, zinc: 0, vitA: 0 },
  },
  {
    presetId: 'blackmores-pregnancy',
    productName: 'Blackmores Pregnancy Gold (per 1 kapsul)',
    servingDescription: '1 kapsul (anjuran umum 2 kapsul/hari)',
    dailyQty: 2,
    nutrients: { calcium: 59, iron: 5, folate: 200, vitD: 500, dha: 125, iodine: 75, zinc: 8, vitA: 0 },
  },
  {
    presetId: 'osfit-dha',
    productName: 'Osfit DHA',
    servingDescription: '1 kapsul/hari',
    dailyQty: 1,
    nutrients: { calcium: 200, iron: 0, folate: 0, vitD: 100, dha: 105, iodine: 0, zinc: 0, vitA: 0 },
  },
  {
    presetId: 'kalsium-500',
    productName: 'Suplemen Kalsium 500 mg (Cal-95 / Calk)',
    servingDescription: '1 kaplet/hari',
    dailyQty: 1,
    nutrients: { calcium: 500, iron: 0, folate: 0, vitD: 200, dha: 0, iodine: 0, zinc: 5, vitA: 0 },
  },
  {
    presetId: 'vit-d3-1000',
    productName: 'Vitamin D3 1000 IU',
    servingDescription: '1 tablet/hari',
    dailyQty: 1,
    nutrients: { calcium: 0, iron: 0, folate: 0, vitD: 1000, dha: 0, iodine: 0, zinc: 0, vitA: 0 },
  },
  {
    presetId: 'susu-bumil',
    productName: 'Susu Ibu Hamil (1 gelas saji)',
    servingDescription: '1 gelas (200-250 ml)',
    dailyQty: 1,
    nutrients: { calcium: 350, iron: 6, folate: 160, vitD: 150, dha: 35, iodine: 45, zinc: 3, vitA: 800 },
  },
];

export function formatNutrientValue(val, unit) {
  const num = Number(val) || 0;
  const rounded = num >= 10 || Number.isInteger(num) ? Math.round(num) : Math.round(num * 10) / 10;
  return `${rounded.toLocaleString('id-ID')} ${unit}`;
}

/**
 * Pick 1 to 3 realistic daily Indonesian food portions to close a specific nutrient deficit.
 */
export function buildFoodPlanForDeficit(spec, deficit) {
  if (!spec?.foods?.length || deficit <= 0) return [];
  const plan = [];
  let remaining = deficit;

  for (const food of spec.foods) {
    if (remaining <= 0 || plan.length >= 3) break;
    // Allow at most 2 servings of a staple item like milk/tofu, 1 serving for liver or salt
    const maxServings = food.name.includes('maks 1x') || food.name.includes('Garam') ? 1 : 2;
    let servings = 1;
    if (remaining >= food.amount * 1.75 && maxServings === 2 && plan.length === 0) {
      servings = 2;
    }
    const gained = Math.round(food.amount * servings * 10) / 10;
    plan.push({
      name: food.name,
      portion: servings > 1 ? `${servings}x (${food.portion})` : food.portion,
      amount: gained,
      unit: spec.unit,
    });
    remaining -= gained;
  }

  return plan;
}

/**
 * Evaluate full daily adequacy, deficits, excess warnings, and timing interactions.
 */
export function evaluateSupplementInventory(items = [], trimesterNumber = 1) {
  const tm = [1, 2, 3].includes(trimesterNumber) ? trimesterNumber : 1;
  const totals = {
    calcium: 0,
    iron: 0,
    folate: 0,
    vitD: 0,
    dha: 0,
    iodine: 0,
    zinc: 0,
    vitA: 0,
  };

  for (const item of items) {
    const qty = Math.max(0, Number(item?.dailyQty) || 0);
    const n = item?.nutrients || {};
    for (const key of Object.keys(totals)) {
      totals[key] += (Number(n[key]) || 0) * qty;
    }
  }

  const rows = NUTRIENT_SPECS.map((spec) => {
    const intake = Math.round((totals[spec.id] || 0) * 10) / 10;
    const target = spec.targetByTrimester[tm] || spec.targetByTrimester[1];
    const pct = target > 0 ? Math.round((intake / target) * 100) : 0;
    const deficit = Math.max(0, Math.round((target - intake) * 10) / 10);
    const isOver = intake > spec.upperLimit;
    const isMet = !isOver && intake >= target * 0.95;
    const status = isOver ? 'over' : isMet ? 'met' : 'low';

    return {
      ...spec,
      intake,
      target,
      pct,
      deficit,
      excess: isOver ? Math.round((intake - spec.upperLimit) * 10) / 10 : 0,
      status,
      foodPlan: status === 'low' ? buildFoodPlanForDeficit(spec, deficit) : [],
    };
  });

  const alerts = [];
  if (totals.calcium >= 200 && totals.iron >= 15) {
    alerts.push({
      id: 'ca-fe-gap',
      type: 'info',
      title: 'Beri Jeda 2 Jam antara Kalsium & Zat Besi',
      message:
        'Kalsium dan Zat Besi saling bersaing saat diserap usus. Minum Kalsium di siang/sore hari, dan TTD/Zat Besi di malam hari.',
    });
  }
  if (totals.calcium > 500) {
    alerts.push({
      id: 'ca-split',
      type: 'info',
      title: 'Bagi Dosis Kalsium Maksimal 500 mg per Kali Minum',
      message:
        'Tubuh menyerap kalsium paling optimal sekitar 500 mg per sekali minum. Jika total suplemen kalsium lebih dari 500 mg, bagi menjadi 2 waktu berbeda.',
    });
  }
  if (totals.vitA > 10000) {
    alerts.push({
      id: 'vita-high',
      type: 'danger',
      title: 'Perhatian: Total Vitamin A Melebihi 10.000 IU',
      message: `Terdeteksi total sekitar ${Math.round(totals.vitA).toLocaleString('id-ID')} IU Vitamin A. Konsultasikan ke dokter kandungan apakah bentuknya Beta-Karoten (aman) atau Retinol dosis tinggi.`,
    });
  }

  const metCount = rows.filter((r) => r.status === 'met').length;
  const lowRows = rows.filter((r) => r.status === 'low');
  const overRows = rows.filter((r) => r.status === 'over');

  return {
    trimester: tm,
    totals,
    rows,
    metCount,
    totalTracked: rows.length,
    lowRows,
    overRows,
    alerts,
  };
}
