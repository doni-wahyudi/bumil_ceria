/**
 * Categories, role scopes, and quick-add templates for customizable weekly tasks & reminders.
 */

export const CUSTOM_TASK_CATEGORIES = [
  { id: 'usg', label: 'Jadwal USG', shortLabel: 'USG', emoji: '🩺' },
  { id: 'kontrol', label: 'Kontrol Dokter / Bidan', shortLabel: 'Kontrol', emoji: '🏥' },
  { id: 'aktivitas', label: 'Yoga & Aktivitas', shortLabel: 'Aktivitas', emoji: '🧘' },
  { id: 'suplemen', label: 'Nutrisi & Suplemen', shortLabel: 'Nutrisi', emoji: '💊' },
  { id: 'persiapan', label: 'Belanja & Persiapan', shortLabel: 'Persiapan', emoji: '🛍️' },
  { id: 'lainnya', label: 'Lainnya', shortLabel: 'Lainnya', emoji: '📝' },
];

export const CUSTOM_TASK_ROLES = [
  { id: 'both', label: 'Bersama' },
  { id: 'mama', label: 'Mama' },
  { id: 'papa', label: 'Papa' },
];

export const CUSTOM_TASK_TEMPLATES = [
  {
    id: 'tpl-usg',
    title: 'Jadwal USG Kehamilan',
    category: 'usg',
    role: 'both',
    priority: 'high',
    time: '09:00',
    notes: 'Bawa Buku KIA dan hasil USG sebelumnya',
  },
  {
    id: 'tpl-kontrol',
    title: 'Kontrol Dokter / Bidan',
    category: 'kontrol',
    role: 'both',
    priority: 'high',
    time: '09:00',
    notes: 'Siapkan daftar pertanyaan dan pantau tensi & BB',
  },
  {
    id: 'tpl-yoga',
    title: 'Latihan Yoga Prenatal',
    category: 'aktivitas',
    role: 'mama',
    priority: 'medium',
    time: '07:00',
    notes: 'Peregangan ringan 15-20 menit dengan matras / gym ball',
  },
  {
    id: 'tpl-walk',
    title: 'Jalan Pagi & Berjemur',
    category: 'aktivitas',
    role: 'both',
    priority: 'medium',
    time: '06:30',
    notes: 'Jalan santai 15-20 menit bersama',
  },
  {
    id: 'tpl-lab',
    title: 'Cek Lab / Hb & Urine',
    category: 'kontrol',
    role: 'mama',
    priority: 'high',
    time: '08:00',
    notes: 'Tanyakan ke dokter apakah perlu puasa sebelum cek darah',
  },
  {
    id: 'tpl-belanja',
    title: 'Belanja Perlengkapan Bayi',
    category: 'persiapan',
    role: 'papa',
    priority: 'medium',
    time: '16:00',
    notes: 'Cek daftar kebutuhan wajib newborn terlebih dahulu',
  },
];

export function getCustomCategoryMeta(categoryId) {
  return (
    CUSTOM_TASK_CATEGORIES.find((c) => c.id === categoryId) ||
    CUSTOM_TASK_CATEGORIES[CUSTOM_TASK_CATEGORIES.length - 1]
  );
}

export function getCustomRoleLabel(roleId) {
  const found = CUSTOM_TASK_ROLES.find((r) => r.id === roleId);
  return found ? found.label : 'Bersama';
}

export function matchesRoleScope(taskRole, activeRole) {
  if (!activeRole || activeRole === 'all') return true;
  if (!taskRole || taskRole === 'both') return true;
  return taskRole === activeRole;
}
