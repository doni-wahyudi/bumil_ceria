/**
 * Indonesian Mandatory Prenatal Lab Tests & Maternal Vaccines (Buku KIA / Kemenkes RI / POGI)
 */

export const LAB_VACCINE_GROUPS = [
  { id: 'all', label: 'Semua' },
  { id: 'tm1', label: 'Trimester 1' },
  { id: 'tm2', label: 'Trimester 2' },
  { id: 'tm3', label: 'Trimester 3' },
  { id: 'vaccine', label: 'Vaksin Ibu' },
];

export const MANDATORY_LABS_VACCINES = [
  // ---- Trimester 1 ----
  {
    id: 'lab-hb-tm1',
    group: 'tm1',
    type: 'lab',
    name: 'Hemoglobin (Hb) Awal Kehamilan',
    scheduleLabel: 'Trimester 1 (Kunjungan K1)',
    normalRange: '>= 11,0 g/dL (TM 1)',
    why: 'Mendeteksi anemia sejak dini agar suplai oksigen ke janin optimal dan mengurangi risiko perdarahan persalinan.',
    mitigation: 'Bila Hb < 11 g/dL, rutinkan TTD Kemenkes / zat besi sesuai dosis dokter, konsumsi protein hewani & vitamin C, lalu cek ulang 1 bulan kemudian.',
  },
  {
    id: 'lab-goldar-rhesus',
    group: 'tm1',
    type: 'lab',
    name: 'Golongan Darah & Rhesus (ABO / Rh)',
    scheduleLabel: 'Trimester 1 (Sekali per kehamilan)',
    normalRange: 'A / B / AB / O · Rhesus (+) atau (-)',
    why: 'Wajib dicatat pada Stiker P4K untuk kesiapan pendonor darah darurat dan mendeteksi ketidakcocokan Rhesus negatif.',
    mitigation: 'Jika ibu Rhesus negatif (-) dan ayah Rhesus positif (+), dokter akan menjadwalkan suntikan Anti-D (RhoGAM) di minggu 28 dan pasca lahir.',
  },
  {
    id: 'lab-triple-eliminasi',
    group: 'tm1',
    type: 'lab',
    name: 'Triple Eliminasi (HIV, Sifilis, Hepatitis B / HBsAg)',
    scheduleLabel: 'Trimester 1 (Wajib Program Kemenkes / Gratis di Puskesmas)',
    normalRange: 'Non-Reaktif pada ketiga parameter',
    why: 'Skrining wajib pemerintah RI untuk mencegah penularan infeksi dari ibu ke bayi sejak dalam kandungan maupun saat persalinan.',
    mitigation: 'Bila salah satu reaktif, jangan panik: terapi obat dini dan protokol vaksin/imunoglobulin bayi saat lahir efektif melindungi si Kecil hingga >95%.',
  },
  {
    id: 'lab-urine-tm1',
    group: 'tm1',
    type: 'lab',
    name: 'Urine Rutin & Protein Urine Awal',
    scheduleLabel: 'Trimester 1',
    normalRange: 'Protein Negatif · Tidak ada infeksi saluran kemih',
    why: 'Mendeteksi infeksi saluran kemih tanpa gejala (bakteriuria asimtomatik) yang bisa memicu kontraksi dini serta nilai dasar protein urine.',
    mitigation: 'Perbanyak minum air putih 8-10 gelas/hari, jangan menahan BAK, dan obati infeksi bila ada dengan antibiotik aman dari dokter.',
  },
  {
    id: 'lab-gdp-tm1',
    group: 'tm1',
    type: 'lab',
    name: 'Gula Darah Puasa / Sewaktu Awal',
    scheduleLabel: 'Trimester 1',
    normalRange: 'Puasa < 92 mg/dL · Sewaktu < 140 mg/dL',
    why: 'Mengetahui apakah ibu sudah memiliki kecenderungan gula darah tinggi sejak sebelum hamil.',
    mitigation: 'Atur pola makan karbohidrat kompleks, cukup protein/serat, dan jalan kaki ringan setelah makan.',
  },

  // ---- Trimester 2 ----
  {
    id: 'lab-ttgo-tm2',
    group: 'tm2',
    type: 'lab',
    name: 'TTGO / Skrining Diabetes Gestasional (75g Glukosa)',
    scheduleLabel: 'Minggu 24 - 28 (Wajib TM 2)',
    normalRange: 'Puasa < 92 · 1 jam < 180 · 2 jam < 153 mg/dL',
    why: 'Hormon plasenta di pertengahan kehamilan dapat memicu resistensi insulin sementara yang membuat berat janin tumbuh terlalu besar.',
    mitigation: 'Bila hasil di atas ambang normal, atur diet rendah indeks glikemik bersama dokter/ahli gizi dan pantau gula darah mandiri.',
  },
  {
    id: 'lab-hb-tm2',
    group: 'tm2',
    type: 'lab',
    name: 'Cek Ulang Hemoglobin (Hb) TM 2',
    scheduleLabel: 'Minggu 24 - 28',
    normalRange: '>= 10,5 g/dL (TM 2)',
    why: 'Volume plasma darah ibu meningkat pesat di TM 2 sehingga Hb cenderung turun secara fisiologis.',
    mitigation: 'Pastikan TTD diminum terpisah minimal 2 jam dari kalsium, teh, kopi, atau susu.',
  },

  // ---- Trimester 3 ----
  {
    id: 'lab-hb-tm3',
    group: 'tm3',
    type: 'lab',
    name: 'Cek Darah Lengkap & Hb Pra-Persalinan',
    scheduleLabel: 'Minggu 32 - 36 (TM 3)',
    normalRange: 'Hb >= 11,0 g/dL · Trombosit >= 150.000/uL',
    why: 'Memastikan cadangan sel darah merah dan faktor pembekuan darah ibu aman sebelum menghadapi persalinan normal maupun sesar.',
    mitigation: 'Jika Hb masih rendah di minggu 32+, diskusikan suplementasi zat besi dosis terapi atau infus zat besi bersama Sp.OG.',
  },
  {
    id: 'lab-protein-tm3',
    group: 'tm3',
    type: 'lab',
    name: 'Cek Protein Urine & Skrining Preeklamsia',
    scheduleLabel: 'Minggu 28 - 40 (Terutama bila tensi >= 140/90)',
    normalRange: 'Protein Urine Negatif (-)',
    why: 'Protein positif disertai tekanan darah tinggi merupakan tanda utama preeklamsia yang membutuhkan pemantauan ketat.',
    mitigation: 'Pantau tensi rutin, cukupi kalsium 1.000 - 1.200 mg/hari, dan segera ke IGD jika pusing berat, pandangan kabur, atau nyeri ulu hati.',
  },

  // ---- Vaksin Kehamilan ----
  {
    id: 'vac-tt',
    group: 'vaccine',
    type: 'vaccine',
    name: 'Status Imunisasi TT / Td (Tetanus Difteri)',
    scheduleLabel: 'Cek status T1 - T5 sejak K1 (Buku KIA)',
    normalRange: 'Status minimal T2 atau sudah lengkap T5 (perlindungan 25 tahun)',
    why: 'Melindungi ibu dan bayi baru lahir dari infeksi tetanus neonatorum melalui transfer antibodi plasenta.',
    mitigation: 'Tunjukkan riwayat imunisasi masa sekolah/calon pengantin ke bidan/Puskesmas untuk menentukan perlu booster Td atau sudah lengkap T5.',
  },
  {
    id: 'vac-tdap',
    group: 'vaccine',
    type: 'vaccine',
    name: 'Vaksin Tdap (Pertusis / Batuk Rejan)',
    scheduleLabel: 'Minggu 27 - 36 di setiap kehamilan (Rekomendasi POGI & ACOG)',
    normalRange: '1 dosis antara Minggu 27 - 36',
    why: 'Transfer antibodi ibu di TM 3 melindungi bayi baru lahir dari batuk rejan berbahaya selama 2 bulan pertama sebelum bayi bisa divaksin sendiri.',
    mitigation: 'Diskusikan ketersediaan vaksin Tdap dengan Sp.OG atau klinik vaksinasi sejak awal Trimester 3.',
  },
  {
    id: 'vac-flu',
    group: 'vaccine',
    type: 'vaccine',
    name: 'Vaksin Influenza Inaktif (Flu Shot)',
    scheduleLabel: 'Aman di semua trimester (1 dosis per musim/tahun)',
    normalRange: '1 dosis vaksin flu inaktif (bukan semprot hidup)',
    why: 'Ibu hamil lebih rentan mengalami komplikasi flu berat; antibodi juga diteruskan ke bayi hingga usia 6 bulan.',
    mitigation: 'Pastikan memilih vaksin influenza inaktif (suntik) dan konsultasikan saat jadwal kontrol.',
  },
];

export function getLabStorageKey(pregnancyId) {
  return `bumilceria_lab_vaccines_${pregnancyId || 'default'}`;
}

export function loadLabVaccineRecords(pregnancyId) {
  try {
    const raw = localStorage.getItem(getLabStorageKey(pregnancyId));
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveLabVaccineRecords(pregnancyId, records) {
  try {
    localStorage.setItem(getLabStorageKey(pregnancyId), JSON.stringify(records));
  } catch {
    // Ignore storage errors cleanly
  }
}
