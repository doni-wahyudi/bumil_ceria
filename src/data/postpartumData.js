/**
 * Postpartum (Masa Nifas 40 Hari), Breastfeeding & Newborn Immunization Data (Buku KIA / IDAI).
 */

export const NIFAS_DAILY_CARE = [
  {
    id: 'nifas-hydrate',
    title: 'Minum cukup (10-12 gelas air) & makan bergizi untuk ASI',
    subtitle: 'Ibu menyusui butuh cairan dan protein ekstra agar pemulihan cepat dan ASI lancar.',
  },
  {
    id: 'nifas-rest',
    title: 'Ikut istirahat saat si Kecil tidur',
    subtitle: 'Izinkan pekerjaan rumah ditunda atau dibantu Papa/keluarga; pemulihan Mama nomor satu.',
  },
  {
    id: 'nifas-hygiene',
    title: 'Jaga kebersihan area luka persalinan & ganti pembalut rutin',
    subtitle: 'Bilas lembut dan keringkan agar pemulihan nifas berjalan nyaman tanpa infeksi.',
  },
  {
    id: 'nifas-emotion',
    title: 'Cek suasana hati Mama hari ini (tanpa memendam sendiri)',
    subtitle: 'Merasa sensitif atau mudah menangis di 2 minggu awal (baby blues) itu wajar; ceritakan ke Papa ya Ma.',
  },
  {
    id: 'nifas-vitamin',
    title: 'Konsumsi Vitamin A nifas (2 kapsul sesuai anjuran) & TTD',
    subtitle: 'Ikuti jadwal kapsul dari bidan/RS untuk membantu pemulihan darah dan kualitas ASI.',
  },
];

export const NEWBORN_IMMUNIZATIONS = [
  {
    id: 'imm-hb0',
    age: 'Baru lahir (< 24 jam)',
    name: 'Hepatitis B (HB-0)',
    desc: 'Perlindungan awal bagi hati bayi, biasanya diberikan segera di RS/klinik persalinan.',
  },
  {
    id: 'imm-bcg',
    age: 'Usia 0-1 bulan',
    name: 'BCG & Polio Tetes 1 (OPV 1)',
    desc: 'Melindungi si Kecil dari tuberkulosis berat dan polio sejak dini.',
  },
  {
    id: 'imm-dpt1',
    age: 'Usia 2 bulan',
    name: 'DPT-HB-Hib 1, Polio 2, PCV 1 & Rotavirus 1',
    desc: 'Jadwal imunisasi dasar pertama di Puskesmas/Posyandu atau dokter anak.',
  },
  {
    id: 'imm-dpt2',
    age: 'Usia 3 bulan',
    name: 'DPT-HB-Hib 2, Polio 3, PCV 2 & Rotavirus 2',
    desc: 'Dosis penguat lanjutan untuk kekebalan tubuh yang makin optimal.',
  },
  {
    id: 'imm-dpt3',
    age: 'Usia 4 bulan',
    name: 'DPT-HB-Hib 3, Polio 4 (IPV) & Rotavirus 3',
    desc: 'Melengkapi seri dasar pertahanan bayi sebelum mulai fase MPASI.',
  },
  {
    id: 'imm-mr',
    age: 'Usia 9 bulan',
    name: 'Campak-Rubella (MR)',
    desc: 'Perlindungan penting terhadap campak dan rubella menjelang ulang tahun pertama.',
  },
];

export const NIFAS_CARE_REMINDERS = [
  'Kunjungan Nifas (KF1-KF4): 6-48 jam, hari ke-3 s/d ke-7, hari ke-8 s/d ke-28, dan hari ke-29 s/d ke-42 pasca bersalin.',
  'Periksa ke dokter/bidan bila muncul demam > 38 C, darah nifas berbau tidak sedap atau sangat banyak, luka jahitan makin bengkak/nyeri, atau rasa sedih berat yang menetap lebih dari 2 minggu.',
];
