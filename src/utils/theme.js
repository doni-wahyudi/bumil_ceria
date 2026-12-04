export const THEME_STORAGE_KEY = 'bumpbuddy_theme';
export const THEME_CHANGE_EVENT = 'bumil:theme-changed';

export const VALID_THEMES = ['light', 'sage', 'dark', 'midnight', 'system'];

export const THEME_OPTIONS = [
  {
    id: 'light',
    label: 'Terang Mawar',
    shortDesc: 'Hangat, cerah & lembut di siang hari',
    isDark: false,
    metaColor: '#FDF8F4',
    swatches: { bg: '#FDF8F4', card: '#FFFFFF', primary: '#B8527A', secondary: '#3A7D82', line: '#DFD3C8' },
  },
  {
    id: 'sage',
    label: 'Hijau Teduh',
    shortDesc: 'Nuansa daun sejuk & menenangkan mata',
    isDark: false,
    metaColor: '#F3F8F5',
    swatches: { bg: '#F3F8F5', card: '#FFFFFF', primary: '#2A6B54', secondary: '#8C523E', line: '#C8DACF' },
  },
  {
    id: 'dark',
    label: 'Malam Hangat',
    shortDesc: 'Gelap hangat & nyaman sebelum tidur',
    isDark: true,
    metaColor: '#1C1917',
    swatches: { bg: '#1C1917', card: '#292524', primary: '#F4B8CD', secondary: '#94D2D6', line: '#574E47' },
  },
  {
    id: 'midnight',
    label: 'Malam Biru',
    shortDesc: 'Gelap sejuk & tenang saat istirahat malam',
    isDark: true,
    metaColor: '#121923',
    swatches: { bg: '#121923', card: '#1E2939', primary: '#8EC5EC', secondary: '#8CD4C4', line: '#42556E' },
  },
];

const THEME_META_COLORS = Object.fromEntries(THEME_OPTIONS.map((t) => [t.id, t.metaColor]));

export function hasExplicitThemePreference() {
  if (typeof window === 'undefined') return true;
  try {
    const val = localStorage.getItem(THEME_STORAGE_KEY);
    return VALID_THEMES.includes(val);
  } catch {
    return true;
  }
}

export function getStoredTheme() {
  if (typeof window === 'undefined') return 'light';
  try {
    const val = localStorage.getItem(THEME_STORAGE_KEY);
    if (VALID_THEMES.includes(val)) return val;
  } catch {
    // ignore storage errors
  }
  return 'system';
}

export function resolveEffectiveTheme(mode) {
  if (mode === 'light' || mode === 'sage' || mode === 'dark' || mode === 'midnight') {
    return mode;
  }
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export function previewTheme(mode) {
  if (typeof document === 'undefined') return;
  const effective = resolveEffectiveTheme(mode);
  const isDark = effective === 'dark' || effective === 'midnight';
  document.documentElement.setAttribute('data-theme', effective);
  document.documentElement.setAttribute('data-color-scheme', isDark ? 'dark' : 'light');

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', THEME_META_COLORS[effective] || '#FDF8F4');
  }
}

export function applyTheme(mode) {
  const valid = VALID_THEMES.includes(mode) ? mode : 'light';
  previewTheme(valid);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, valid);
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: valid }));
  }
  return valid;
}
