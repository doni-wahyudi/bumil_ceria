import { FETAL_GROWTH_DATA } from '../data/fetalGrowthData.js';

/**
 * Deterministic Obstetrical Biometry & Growth Projection Engine
 * Separates mathematical calculation from LLM prose to eliminate numeric hallucinations.
 */

function getReferenceAtWeek(week) {
  const clamped = Math.max(1, Math.min(40, Math.round(Number(week) || 12)));
  const entry = FETAL_GROWTH_DATA[clamped - 1];
  const p50 = entry.weightGrams;
  return {
    week: clamped,
    p50,
    p10: Math.round(p50 * 0.82),
    p90: Math.round(p50 * 1.18),
  };
}

/**
 * Calculate Estimated Fetal Weight (TBJ / EFW) using Hadlock formulas.
 * Accepts inputs in millimeters (mm), converts internally to centimeters (cm).
 */
export function calculateHadlockEFW({ bpdMm, hcMm, acMm, flMm }) {
  const bpd = parseFloat(bpdMm) / 10;
  const hc = parseFloat(hcMm) / 10;
  const ac = parseFloat(acMm) / 10;
  const fl = parseFloat(flMm) / 10;

  let log10Efw = null;
  let formula = '';

  if (bpd > 0 && hc > 0 && ac > 0 && fl > 0) {
    // Hadlock IV (BPD, HC, AC, FL)
    log10Efw = 1.3596 + 0.0064 * hc + 0.0424 * ac + 0.174 * fl + 0.00061 * bpd * ac - 0.00386 * ac * fl;
    formula = 'Hadlock IV (BPD, HC, AC, FL)';
  } else if (hc > 0 && ac > 0 && fl > 0) {
    // Hadlock III (HC, AC, FL)
    log10Efw = 1.326 - 0.00326 * ac * fl + 0.0107 * hc + 0.0438 * ac + 0.158 * fl;
    formula = 'Hadlock III (HC, AC, FL)';
  } else if (bpd > 0 && ac > 0 && fl > 0) {
    // Hadlock III (BPD, AC, FL)
    log10Efw = 1.335 - 0.0034 * ac * fl + 0.0316 * bpd + 0.0457 * ac + 0.1623 * fl;
    formula = 'Hadlock III (BPD, AC, FL)';
  } else {
    return null;
  }

  const grams = Math.round(10 ** log10Efw);
  if (!Number.isFinite(grams) || grams < 10 || grams > 6500) {
    return null;
  }
  return { grams, formula };
}

/**
 * Evaluate fetal Head Circumference to Abdominal Circumference (HC/AC) symmetry ratio.
 */
export function evaluateHcAcRatio(hcMm, acMm, week) {
  const hc = parseFloat(hcMm);
  const ac = parseFloat(acMm);
  const wk = Math.max(12, Math.min(40, Number(week) || 20));
  if (!hc || !ac || hc <= 0 || ac <= 0) return null;

  const ratio = Math.round((hc / ac) * 100) / 100;
  // Expected norm tapers smoothly from ~1.20 at week 20 to ~1.00 at week 40
  const expected = wk <= 20 ? 1.2 : Math.max(0.98, 1.2 - ((wk - 20) * 0.2) / 20);

  if (ratio > expected + 0.1) {
    return {
      ratio,
      expected: Math.round(expected * 100) / 100,
      status: 'asymmetric_small_ac',
      tone: 'warning',
      label: 'Asimetris (Perut Lebih Kecil)',
      detail: `Rasio HC/AC (${ratio}) lebih tinggi dari rentang rata-rata Mg ${wk} (~${expected.toFixed(2)}). Pantau asupan protein & aliran plasenta bersama Sp.OG.`,
    };
  }

  if (ratio < expected - 0.1) {
    return {
      ratio,
      expected: Math.round(expected * 100) / 100,
      status: 'large_ac',
      tone: 'accent',
      label: 'Lingkar Perut Lebih Dominan',
      detail: `Rasio HC/AC (${ratio}) sedikit lebih rendah akibat lingkar perut (AC) tumbuh dominan. Jaga pola karbohidrat dan cek gula darah sesuai anjuran dokter.`,
    };
  }

  return {
    ratio,
    expected: Math.round(expected * 100) / 100,
    status: 'symmetric',
    tone: 'success',
    label: 'Proporsi Simetris',
    detail: `Rasio kepala dan lingkar perut janin (${ratio}) tumbuh harmonis sesuai usia kehamilan Mg ${wk}.`,
  };
}

function estimatePercentile(efwGrams, week) {
  const ref = getReferenceAtWeek(week);
  const halfSpan = Math.max(1, ref.p90 - ref.p50);
  if (efwGrams === ref.p50) return 50;
  const zApprox = ((efwGrams - ref.p50) / halfSpan) * 40;
  return Math.max(1, Math.min(99, Math.round(50 + zApprox)));
}

function classifyBirthRange(minG, maxG, centerG) {
  if (centerG < 2500) {
    return {
      tone: 'warning',
      categoryLabel: 'Risiko BBLR (<2.500 g)',
    };
  }
  if (centerG > 4000) {
    return {
      tone: 'warning',
      categoryLabel: 'Waspada Makrosomia (>4.000 g)',
    };
  }
  if (centerG >= 3800) {
    return {
      tone: 'accent',
      categoryLabel: 'Cenderung Besar (3.800 - 4.000 g)',
    };
  }
  return {
    tone: 'success',
    categoryLabel: 'Ideal (2.500 - 3.800 g)',
  };
}

function getLatestMetricRecord(vitals, fieldName) {
  return vitals.find((v) => v[fieldName] !== null && v[fieldName] !== undefined && String(v[fieldName]).trim() !== '') || null;
}

/**
 * Analyze USG records together with maternal vitals and clinical profile context.
 */
export function analyzeFetalGrowthPrediction({
  usgRecords = [],
  maternalVitals = [],
  profile = {},
  currentWeek = 20,
}) {
  const sortedUsgDesc = [...usgRecords].sort((a, b) => {
    const wDiff = (parseInt(b.week, 10) || 0) - (parseInt(a.week, 10) || 0);
    if (wDiff !== 0) return wDiff;
    return String(b.date || '').localeCompare(String(a.date || ''));
  });
  const latestUsg = sortedUsgDesc[0] || null;

  const efwScansAsc = [...usgRecords]
    .filter((r) => r.efw && !Number.isNaN(parseFloat(r.efw)) && parseInt(r.week, 10) >= 12)
    .map((r) => ({
      id: r.id,
      date: r.date,
      week: Math.min(40, Math.max(12, parseInt(r.week, 10))),
      efw: Math.round(parseFloat(r.efw)),
      hc: parseFloat(r.hc) || null,
      ac: parseFloat(r.ac) || null,
    }))
    .sort((a, b) => (a.week !== b.week ? a.week - b.week : String(a.date || '').localeCompare(String(b.date || ''))));

  const clinicalContext = profile?.clinicalContext || {};
  const isTwin = clinicalContext.pregnancyType === 'twin';

  let currentPercentile = null;
  let currentStatusLabel = null;
  let currentStatusTone = 'neutral';
  let growthVelocity = null;
  let projectedBirthRange = null;
  let projectionPoints = [];

  if (efwScansAsc.length > 0) {
    const latestScan = efwScansAsc[efwScansAsc.length - 1];
    const refLatest = getReferenceAtWeek(latestScan.week);
    currentPercentile = estimatePercentile(latestScan.efw, latestScan.week);

    if (latestScan.efw < refLatest.p10) {
      currentStatusLabel = `Di Bawah P10 (~P${currentPercentile})`;
      currentStatusTone = 'warning';
    } else if (latestScan.efw > refLatest.p90) {
      currentStatusLabel = `Di Atas P90 (~P${currentPercentile})`;
      currentStatusTone = 'accent';
    } else {
      currentStatusLabel = `Ideal P10-P90 (~P${currentPercentile})`;
      currentStatusTone = 'success';
    }

    if (efwScansAsc.length >= 2) {
      const prevScan = efwScansAsc[efwScansAsc.length - 2];
      const deltaWeeks = latestScan.week - prevScan.week;
      if (deltaWeeks >= 2) {
        const gramsPerWeek = Math.round((latestScan.efw - prevScan.efw) / deltaWeeks);
        const refPrev = getReferenceAtWeek(prevScan.week);
        const expectedGramsPerWeek = Math.round((refLatest.p50 - refPrev.p50) / deltaWeeks);
        const prevPct = estimatePercentile(prevScan.efw, prevScan.week);
        const percentileShift = currentPercentile - prevPct;

        let velocityTone = 'success';
        let velocityLabel = `${gramsPerWeek} g/mg (Sesuai laju)`;
        if (percentileShift <= -20) {
          velocityTone = 'warning';
          velocityLabel = `${gramsPerWeek} g/mg (Melambat, turun ${Math.abs(percentileShift)} persentil)`;
        } else if (percentileShift >= 20) {
          velocityTone = 'accent';
          velocityLabel = `${gramsPerWeek} g/mg (Meningkat cepat +${percentileShift} persentil)`;
        }

        growthVelocity = {
          gramsPerWeek,
          expectedGramsPerWeek,
          percentileShift,
          tone: velocityTone,
          label: velocityLabel,
        };
      }
    }

    // Conditional projection from latest scan week to term (Week 39-40)
    const rawRatio = latestScan.efw / Math.max(1, refLatest.p50);
    const dampedRatio = Math.max(0.68, Math.min(1.38, 1 + (rawRatio - 1) * 0.88));
    const twinFactor = isTwin ? 0.86 : 1;

    if (latestScan.week < 40) {
      const targetWeeks = [latestScan.week];
      for (let w = Math.ceil((latestScan.week + 1) / 4) * 4; w < 39; w += 4) {
        if (w > latestScan.week) targetWeeks.push(w);
      }
      if (!targetWeeks.includes(39) && latestScan.week < 39) targetWeeks.push(39);
      if (!targetWeeks.includes(40)) targetWeeks.push(40);

      projectionPoints = targetWeeks.map((wk, idx) => {
        if (idx === 0) {
          return { week: wk, efw: latestScan.efw };
        }
        const refW = getReferenceAtWeek(wk);
        const applyTwin = wk >= 28 ? twinFactor : 1;
        return {
          week: wk,
          efw: Math.round(refW.p50 * dampedRatio * applyTwin),
        };
      });
    }

    const ref39 = getReferenceAtWeek(39);
    const center39 = latestScan.week >= 39
      ? latestScan.efw
      : Math.round(ref39.p50 * dampedRatio * twinFactor);
    const minG = Math.round(center39 * 0.9);
    const maxG = Math.round(center39 * 1.1);
    const rangeClass = classifyBirthRange(minG, maxG, center39);

    projectedBirthRange = {
      centerG: center39,
      minG,
      maxG,
      tone: rangeClass.tone,
      categoryLabel: rangeClass.categoryLabel,
      note: isTwin
        ? 'Menggunakan faktor penyesuaian kehamilan kembar (margin USG +/-10%).'
        : 'Mempertahankan jalur persentil janin saat ini hingga Minggu 39 (margin USG +/-10%).',
    };
  }

  // HC/AC Symmetry
  const hcAcEval = latestUsg
    ? evaluateHcAcRatio(latestUsg.hc, latestUsg.ac, latestUsg.week)
    : null;

  // Due Date / Dating Reconciliation
  let datingCheck = null;
  if (latestUsg && latestUsg.gaUsgWeeks) {
    const recordedWeek = parseInt(latestUsg.week, 10) || currentWeek;
    const usgWeekFloat = Number(latestUsg.gaUsgWeeks) + (Number(latestUsg.gaUsgDays) || 0) / 7;
    const diffDays = Math.round((usgWeekFloat - recordedWeek) * 7);
    const absDays = Math.abs(diffDays);
    const mismatchThreshold = recordedWeek <= 13 ? 7 : 14;
    if (absDays > mismatchThreshold) {
      datingCheck = {
        tone: 'warning',
        diffDays,
        label: `Selisih ${absDays} hari dari HPHT`,
        detail: `Usia USG (${latestUsg.gaUsgWeeks}m ${latestUsg.gaUsgDays || 0}h) berbeda ${absDays} hari dibanding catatan HPHT (Mg ${recordedWeek}). Konfirmasi HPL resmi ke Sp.OG.`,
      };
    } else {
      datingCheck = {
        tone: 'success',
        diffDays,
        label: `Sesuai HPHT (selisih <= ${absDays} hari)`,
        detail: 'Usia kehamilan menurut biometri USG selaras dengan hitungan HPHT.',
      };
    }
  }

  // Maternal & Clinical Context Correlations
  const correlations = [];
  const latestBp = getLatestMetricRecord(maternalVitals, 'systolic');
  const latestHb = getLatestMetricRecord(maternalVitals, 'hemoglobin');
  const latestSugar = getLatestMetricRecord(maternalVitals, 'bloodSugar');
  const latestWeight = getLatestMetricRecord(maternalVitals, 'weight');

  if (latestBp) {
    const sys = parseFloat(latestBp.systolic);
    const dia = parseFloat(latestBp.diastolic);
    if (sys >= 140 || dia >= 90) {
      correlations.push({
        id: 'corr-bp',
        tone: 'danger',
        title: `Tekanan Darah Ibu Tinggi (${latestBp.systolic}/${latestBp.diastolic} mmHg)`,
        detail: currentPercentile !== null && currentPercentile <= 20
          ? 'Kombinasi tensi tinggi dan persentil janin rendah perlu evaluasi aliran darah tali pusat (Doppler) oleh Sp.OG segera.'
          : 'Hipertensi dapat memengaruhi perfusi plasenta. Pantau laju pertambahan berat janin & AC secara ketat.',
      });
    }
  }

  if (latestHb && parseFloat(latestHb.hemoglobin) < 11.0) {
    correlations.push({
      id: 'corr-hb',
      tone: 'warning',
      title: `Hemoglobin Ibu Rendah (${latestHb.hemoglobin} g/dL)`,
      detail: 'Anemia berisiko membatasi suplai oksigen ke janin. Pastikan kepatuhan konsumsi Tablet Tambah Darah (TTD) harian.',
    });
  }

  const hasHighSugar = (latestSugar && parseFloat(latestSugar.bloodSugar) >= 140) || clinicalContext.gdmStatus === 'gdm';
  if (hasHighSugar) {
    correlations.push({
      id: 'corr-gdm',
      tone: 'accent',
      title: clinicalContext.gdmStatus === 'gdm' ? 'Riwayat / Risiko Diabetes Gestasional' : `Gula Darah Sewaktu Tinggi (${latestSugar.bloodSugar} mg/dL)`,
      detail: 'Kadar gula ibu memengaruhi lingkar perut janin (AC) dan risiko bayi besar (>4.000 g). Pantau AC janin dan atur indeks glikemik makanan.',
    });
  }

  if (isTwin) {
    correlations.push({
      id: 'corr-twin',
      tone: 'accent',
      title: 'Kehamilan Kembar (Gemeli)',
      detail: 'Proyeksi berat lahir sudah disesuaikan, namun dokter tetap perlu menilai masing-masing janin secara terpisah.',
    });
  }

  if (clinicalContext.cycleRegularity === 'irregular') {
    correlations.push({
      id: 'corr-cycle',
      tone: 'neutral',
      title: 'Siklus Haid Tidak Teratur',
      detail: 'HPL paling akurat mengacu pada USG Trimester 1 (CRL) dibanding perhitungan HPHT biasa.',
    });
  }

  if (clinicalContext.parity === 'multipara' && clinicalContext.prevBirthWeight === 'high') {
    correlations.push({
      id: 'corr-prev-high',
      tone: 'accent',
      title: 'Riwayat Lahir > 4 kg Sebelumnya',
      detail: 'Memiliki riwayat bayi besar meningkatkan peluang janin tumbuh lebih besar. Perhatikan tren TBJ trimester 3.',
    });
  } else if (clinicalContext.parity === 'multipara' && clinicalContext.prevBirthWeight === 'low') {
    correlations.push({
      id: 'corr-prev-low',
      tone: 'warning',
      title: 'Riwayat Lahir < 2,5 kg Sebelumnya',
      detail: 'Penting memantau kenaikan berat ibu dan kurva EFW agar kecukupan gizi plasenta selalu terjaga.',
    });
  }

  // Precision Score (0..100) + Actionable Missing Factors
  let precisionScore = 0;
  const missingFactors = [];

  if (efwScansAsc.length >= 1) {
    precisionScore += 30;
  } else {
    missingFactors.push({
      id: 'miss-efw',
      label: 'Masukkan angka TBJ (EFW) hasil USG terbaru atau ukur BPD/HC/AC/FL.',
      actionTab: 'usg',
    });
  }

  if (efwScansAsc.length >= 2) {
    precisionScore += 25;
  } else {
    missingFactors.push({
      id: 'miss-trend',
      label: 'Catat minimal 2 kali hasil USG berbeda minggu untuk membaca laju pertumbuhan janin.',
      actionTab: 'usg',
    });
  }

  if (hcAcEval) {
    precisionScore += 15;
  } else {
    missingFactors.push({
      id: 'miss-hcac',
      label: 'Lengkapi data HC & AC pada formulir USG untuk cek kesimetrisan nutrisi.',
      actionTab: 'usg',
    });
  }

  const hasBaselineAndWeight = Boolean(profile?.heightCm && profile?.prePregnancyWeight && latestWeight);
  const hasVitals = Boolean(latestBp && latestHb);
  if (hasBaselineAndWeight && hasVitals) {
    precisionScore += 15;
  } else {
    missingFactors.push({
      id: 'miss-vitals',
      label: hasBaselineAndWeight
        ? 'Lengkapi catatan Tensi & Hb terbaru di tab Kondisi Ibu.'
        : 'Catat Tinggi/BB Pra-Hamil & Berat Badan rutin di tab Kondisi Ibu.',
      actionTab: 'mother',
    });
  }

  const hasClinicalCtx = Boolean(clinicalContext.pregnancyType && clinicalContext.cycleRegularity);
  if (hasClinicalCtx) {
    precisionScore += 15;
  } else {
    missingFactors.push({
      id: 'miss-context',
      label: 'Isi Data Klinis Tambahan di Profil (Tunggal/Kembar, GDM, Riwayat Persalinan).',
      actionTab: 'profile',
    });
  }

  // Suggested Doctor Questions
  const suggestedQuestions = [];
  if (currentPercentile !== null && currentPercentile <= 15) {
    suggestedQuestions.push('Dokter, persentil berat janin saya cenderung di batas bawah. Apakah aliran darah tali pusat dan nutrisi plasenta masih baik?');
  } else if (projectedBirthRange && projectedBirthRange.centerG > 3800) {
    suggestedQuestions.push('Dokter, tren TBJ janin mengarah cukup besar. Apakah saya perlu tes gula darah ulang atau penyesuaian pola makan?');
  }
  if (growthVelocity && growthVelocity.percentileShift <= -20) {
    suggestedQuestions.push('Dokter, laju kenaikan berat janin tampak melambat dibanding kontrol sebelumnya. Kapan jadwal kontrol USG evaluasi berikutnya?');
  }
  if (hcAcEval && hcAcEval.status === 'asymmetric_small_ac') {
    suggestedQuestions.push('Dokter, lingkar perut (AC) janin tampak lebih kecil dibanding ukuran kepalanya. Apa saran nutrisi harian terbaik untuk mengejarnya?');
  }
  if (datingCheck && datingCheck.tone === 'warning') {
    suggestedQuestions.push(`Dokter, ada selisih ${Math.abs(datingCheck.diffDays)} hari antara usia kehamilan HPHT dan USG. HPL mana yang sebaiknya menjadi patokan resmi?`);
  }
  if (suggestedQuestions.length === 0 && latestUsg) {
    suggestedQuestions.push(`Dokter, melihat hasil USG Mg ${latestUsg.week || currentWeek}${latestUsg.efw ? ` (TBJ ${latestUsg.efw} g)` : ''}, apakah posisi janin dan volume ketuban sudah optimal menjelang trimester berikutnya?`);
  }

  return {
    latestUsg,
    scanCount: efwScansAsc.length,
    currentPercentile,
    currentStatusLabel,
    currentStatusTone,
    growthVelocity,
    hcAcEval,
    projectedBirthRange,
    projectionPoints,
    datingCheck,
    correlations,
    precisionScore,
    missingFactors,
    suggestedQuestions: suggestedQuestions.slice(0, 4),
  };
}
