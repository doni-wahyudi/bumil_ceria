/**
 * Symptom catalog & gentle sleep quality options for Daily Symptom Tracker.
 * Maps smoothly to 3-tier relief tips in weeklyHealthCareData.js.
 */

export const SYMPTOM_CATALOG = [
  { id: 'nausea', label: 'Mual / Enek', emoji: '🍵', reliefKey: 'nausea' },
  { id: 'headache', label: 'Pusing / Sakit Kepala', emoji: '💆', reliefKey: 'headache' },
  { id: 'fatigue', label: 'Cepat Lelah', emoji: '😴', reliefKey: 'fatigue' },
  { id: 'heartburn', label: 'Maag / Asam Lambung', emoji: '🔥', reliefKey: 'heartburn' },
  { id: 'constipation', label: 'Sembelit / Kembung', emoji: '🌿', reliefKey: 'constipation' },
  { id: 'backPain', label: 'Pegal Punggung / Pinggang', emoji: '🧘', reliefKey: 'backPain' },
  { id: 'legCramp', label: 'Kram Betis', emoji: '🦵', reliefKey: 'legCramp' },
  { id: 'swelling', label: 'Kaki Bengkak Ringan', emoji: '🦶', reliefKey: 'swelling' },
  { id: 'insomnia', label: 'Susah Tidur', emoji: '🌙', reliefKey: 'insomnia' },
  { id: 'fluCough', label: 'Flu / Batuk Ringan', emoji: '🤧', reliefKey: 'fluCough' },
  { id: 'braxton', label: 'Perut Mengencang Ringan', emoji: '🤍', reliefKey: 'backPain' },
];

export const SEVERITY_LEVELS = [
  { id: 'ringan', label: 'Ringan', color: 'var(--color-secondary-dark)' },
  { id: 'sedang', label: 'Sedang', color: 'var(--color-accent-dark)' },
  { id: 'berat', label: 'Perlu Perhatian', color: 'var(--color-danger)' },
];

export const SLEEP_OPTIONS = [
  { id: 'nyenyak', label: 'Nyenyak', emoji: '✨' },
  { id: 'cukup', label: 'Cukup', emoji: '🙂' },
  { id: 'kurang', label: 'Kurang Tidur', emoji: '😴' },
];
