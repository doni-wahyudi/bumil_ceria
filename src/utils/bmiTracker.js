/**
 * Sahabat Bumil - BMI & Gestational Weight Gain Tracker Utilities
 *
 * Implements Institute of Medicine (IOM 2009) & Kemenkes RI (Buku KIA)
 * clinical guidelines for maternal pre-pregnancy BMI classification and
 * healthy gestational weight gain corridors across pregnancy weeks (0-40).
 */

/**
 * @typedef {'underweight' | 'normal' | 'overweight' | 'obese'} BMICategory
 */

/**
 * Calculate Body Mass Index (BMI / IMT)
 * Formula: weight (kg) / (height (m) ^ 2)
 *
 * @param {number|string} weightKg
 * @param {number|string} heightCm
 * @returns {number|null}
 */
export function calculateBMI(weightKg, heightCm) {
  const w = parseFloat(weightKg);
  const h = parseFloat(heightCm);
  if (!w || !h || h <= 0) return null;
  const heightM = h / 100;
  const bmi = w / (heightM * heightM);
  return Math.round(bmi * 10) / 10;
}

/**
 * Standard IOM 2009 & Kemenkes RI Guidelines Data
 */
export const BMI_GUIDELINES = {
  underweight: {
    category: 'underweight',
    label: 'IMT Ringan (< 18.5)',
    badgeColor: 'warning',
    colorHex: '#f59e0b',
    rangeLabel: '< 18.5',
    totalGainMin: 12.5,
    totalGainMax: 18.0,
    rateT2T3Label: '~0.51 kg / minggu (0.44 - 0.58)',
    rateT2T3Avg: 0.51,
    summary: 'Perkiraan kenaikan sehat 12.5 – 18.0 kg',
    advice:
      'Yuk nikmati tambahan camilan padat gizi dan protein secara bertahap agar energi Mama makin kuat dan berat badan si Kecil tumbuh optimal.',
  },
  normal: {
    category: 'normal',
    label: 'IMT Ideal (18.5 – 24.9)',
    badgeColor: 'success',
    colorHex: '#10b981',
    rangeLabel: '18.5 – 24.9',
    totalGainMin: 11.5,
    totalGainMax: 16.0,
    rateT2T3Label: '~0.42 kg / minggu (0.35 - 0.50)',
    rateT2T3Avg: 0.42,
    summary: 'Perkiraan kenaikan sehat 11.5 – 16.0 kg',
    advice:
      'Keren Ma, IMT awal Mama berada di rentang ideal! Teruskan pola makan seimbang dengan sayur, buah, protein, serta vitamin kehamilan rutin ya.',
  },
  overweight: {
    category: 'overweight',
    label: 'IMT di Atas Rata-rata (25.0 – 29.9)',
    badgeColor: 'warning',
    colorHex: '#f97316',
    rangeLabel: '25.0 – 29.9',
    totalGainMin: 7.0,
    totalGainMax: 11.5,
    rateT2T3Label: '~0.28 kg / minggu (0.23 - 0.33)',
    rateT2T3Avg: 0.28,
    summary: 'Perkiraan kenaikan sehat 7.0 – 11.5 kg',
    advice:
      'Tetap nyaman dan bahagia ya Ma. Yuk jaga kenaikan berat perlahan dengan memilih camilan buah segar, mengurangi minuman manis, dan jalan pagi santai 20-30 menit.',
  },
  obese: {
    category: 'obese',
    label: 'IMT ≥ 30 (Pendampingan Gizi)',
    badgeColor: 'danger',
    colorHex: '#ef4444',
    rangeLabel: '≥ 30.0',
    totalGainMin: 5.0,
    totalGainMax: 9.0,
    rateT2T3Label: '~0.22 kg / minggu (0.17 - 0.27)',
    rateT2T3Avg: 0.22,
    summary: 'Perkiraan kenaikan sehat 5.0 – 9.0 kg',
    advice:
      'Setiap tubuh ibu itu unik dan istimewa. Kontrol rutin bersama dokter kandungan dan ahli gizi akan membantu menjaga tensi, gula darah, dan kenyamanan Mama hingga hari persalinan.',
  },
};

/**
 * Classify BMI according to WHO & Kemenkes RI standard
 *
 * @param {number|null} bmi
 * @returns {typeof BMI_GUIDELINES.normal}
 */
export function classifyBMI(bmi) {
  if (bmi === null || bmi === undefined || isNaN(bmi)) {
    return BMI_GUIDELINES.normal;
  }
  if (bmi < 18.5) return BMI_GUIDELINES.underweight;
  if (bmi < 25.0) return BMI_GUIDELINES.normal;
  if (bmi < 30.0) return BMI_GUIDELINES.overweight;
  return BMI_GUIDELINES.obese;
}

/**
 * Calculate recommended gestational weight gain range (min, max, avg) at a given gestational week
 *
 * Curve model:
 * - Week 0 to 13 (Trimester 1): Total target gain 0.5 - 2.0 kg.
 * - Week 14 to 40 (Trimester 2 & 3): Linear progression up to totalGainMin and totalGainMax.
 *
 * @param {number} week - Gestational week (0 to 42)
 * @param {BMICategory|string} categoryKey
 * @returns {{ minGain: number, maxGain: number, avgGain: number }}
 */
export function getTargetGainAtWeek(week, categoryKey = 'normal') {
  const guide = BMI_GUIDELINES[categoryKey] || BMI_GUIDELINES.normal;
  const w = Math.max(0, Math.min(42, Number(week) || 0));

  if (w === 0) {
    return { minGain: 0, maxGain: 0, avgGain: 0 };
  }

  // Trimester 1 (Weeks 1 to 13)
  if (w <= 13) {
    const fraction = w / 13;
    const minGain = Math.round(fraction * 0.5 * 10) / 10;
    const maxGain = Math.round(fraction * 2.0 * 10) / 10;
    const avgGain = Math.round(((minGain + maxGain) / 2) * 10) / 10;
    return { minGain, maxGain, avgGain };
  }

  // Trimesters 2 & 3 (Weeks 14 to 40)
  const t2Weeks = w - 13;
  const remainingWeeks = 27; // 40 - 13
  const t2MinGain = guide.totalGainMin - 0.5;
  const t2MaxGain = guide.totalGainMax - 2.0;

  const minGain = Math.round((0.5 + (t2Weeks / remainingWeeks) * t2MinGain) * 10) / 10;
  const maxGain = Math.round((2.0 + (t2Weeks / remainingWeeks) * t2MaxGain) * 10) / 10;
  const avgGain = Math.round(((minGain + maxGain) / 2) * 10) / 10;

  return { minGain, maxGain, avgGain };
}

/**
 * Generate full 0-40 week trajectory curve for SVG charting
 *
 * @param {BMICategory|string} categoryKey
 * @param {number} prePregnancyWeight
 * @returns {Array<{ week: number, minGain: number, maxGain: number, minWeight: number, maxWeight: number }>}
 */
export function generateWeightGainCorridor(categoryKey = 'normal', prePregnancyWeight = 0) {
  const points = [];
  const baseW = Number(prePregnancyWeight) || 0;

  for (let w = 0; w <= 40; w++) {
    const { minGain, maxGain } = getTargetGainAtWeek(w, categoryKey);
    points.push({
      week: w,
      minGain,
      maxGain,
      minWeight: Math.round((baseW + minGain) * 10) / 10,
      maxWeight: Math.round((baseW + maxGain) * 10) / 10,
    });
  }

  return points;
}

/**
 * Evaluate current weight against target corridor
 *
 * @param {number|string} currentWeight
 * @param {number|string} prePregnancyWeight
 * @param {number|string} currentWeek
 * @param {BMICategory|string} categoryKey
 */
export function evaluateWeightGain(currentWeight, prePregnancyWeight, currentWeek, categoryKey = 'normal') {
  const curr = parseFloat(currentWeight);
  const base = parseFloat(prePregnancyWeight);
  const week = parseInt(currentWeek, 10) || 0;

  if (isNaN(curr) || isNaN(base) || base <= 0) {
    return null;
  }

  const actualGain = Math.round((curr - base) * 10) / 10;
  const { minGain, maxGain } = getTargetGainAtWeek(week, categoryKey);

  // Status tolerance (+/- 0.3 kg)
  if (actualGain < minGain - 0.3) {
    const deficit = Math.round((minGain - actualGain) * 10) / 10;
    return {
      status: 'under',
      label: 'Perlu Tambahan Energi',
      color: 'warning',
      colorHex: '#f59e0b',
      actualGain,
      targetMin: minGain,
      targetMax: maxGain,
      difference: -deficit,
      summary: `Kenaikan saat ini (+${actualGain} kg) masih sekitar ${deficit} kg di bawah rentang anjuran (${minGain} - ${maxGain} kg).`,
      advice:
        'Pelan-pelan ya Ma, terutama bila Mama sempat mengalami mual. Yuk tambahkan camilan hangat padat gizi seperti susu hamil, alpukat, telur, atau kacang-kacangan agar Mama dan si Kecil makin bertenaga.',
    };
  }

  if (actualGain > maxGain + 0.3) {
    const excess = Math.round((actualGain - maxGain) * 10) / 10;
    return {
      status: 'over',
      label: 'Sedikit di Atas Rentang',
      color: 'danger',
      colorHex: '#ef4444',
      actualGain,
      targetMin: minGain,
      targetMax: maxGain,
      difference: excess,
      summary: `Kenaikan saat ini (+${actualGain} kg) sekitar ${excess} kg di atas batas atas anjuran (${minGain} - ${maxGain} kg).`,
      advice:
        'Tidak perlu cemas atau menyalahkan diri sendiri ya Ma, tubuh setiap ibu berubah dengan caranya sendiri. Pelan-pelan yuk ganti minuman manis dengan air putih, perbanyak sayur berserat, dan tetap nikmati gerak ringan harian.',
    };
  }

  return {
    status: 'ideal',
    label: 'Ideal & Seimbang',
    color: 'success',
    colorHex: '#10b981',
    actualGain,
    targetMin: minGain,
    targetMax: maxGain,
    difference: 0,
    summary: `Hebat Ma! Kenaikan saat ini (+${actualGain} kg) sangat pas di dalam rentang sehat (${minGain} - ${maxGain} kg).`,
    advice:
      'Luar biasa sekali! Teruskan pola makan seimbang dan kebiasaan baik Mama saat ini, si Kecil pasti senang di dalam sana.',
  };
}
