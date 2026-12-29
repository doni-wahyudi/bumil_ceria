export const THEME_STORAGE_KEY = 'bumpbuddy_theme';
export const BG_STORAGE_KEY = 'bumpbuddy_bg_pattern';
export const BG_INTENSITY_STORAGE_KEY = 'bumpbuddy_bg_intensity';
export const THEME_CHANGE_EVENT = 'bumil:theme-changed';

export const THEME_OPTIONS = [
  {
    id: 'light',
    label: 'Terang Mawar',
    styleTag: 'Klasik KIA',
    styleModel: 'classic',
    group: 'light',
    shortDesc: 'Hangat, bersih & lembut khas Buku KIA',
    isDark: false,
    defaultBg: 'botanical-kia',
    metaColor: '#FDF8F4',
    swatches: {
      bg: '#FDF8F4',
      card: '#FFFFFF',
      primary: '#B8527A',
      secondary: '#3A7D82',
      accent: '#C88A22',
      line: '#DFD3C8',
    },
  },
  {
    id: 'glass-bloom',
    label: 'Kaca Embun',
    styleTag: 'Glassmorphism',
    styleModel: 'glass',
    group: 'light',
    shortDesc: 'Kartu kaca buram pastel tembus cahaya aurora',
    isDark: false,
    defaultBg: 'aurora-pastel',
    metaColor: '#F5EFFA',
    swatches: {
      bg: 'linear-gradient(135deg, #FCE7F3 0%, #EDE9FE 52%, #DCFCE7 100%)',
      card: 'rgba(255, 255, 255, 0.72)',
      primary: '#9D4EDD',
      secondary: '#0D9488',
      accent: '#E06D94',
      line: 'rgba(157, 78, 221, 0.24)',
    },
  },
  {
    id: 'paper-journal',
    label: 'Jurnal Buku KIA',
    styleTag: 'Editorial Serif',
    styleModel: 'editorial',
    group: 'light',
    shortDesc: 'Huruf klasik elegan & kartu kertas catatan hangat',
    isDark: false,
    defaultBg: 'journal-dots',
    metaColor: '#F9F4E8',
    swatches: {
      bg: '#F9F4E8',
      card: '#FFFDF7',
      primary: '#A84A32',
      secondary: '#3D5A45',
      accent: '#B58124',
      line: '#D9CCB4',
    },
  },
  {
    id: 'soft-clay',
    label: 'Awan Clay',
    styleTag: 'Soft 3D Pill',
    styleModel: 'clay',
    group: 'light',
    shortDesc: 'Kartu empuk 3D membulat bernuansa kamar bayi',
    isDark: false,
    defaultBg: 'clouds-lullaby',
    metaColor: '#F2F6FC',
    swatches: {
      bg: 'linear-gradient(150deg, #EEF4FC 0%, #FDF2F5 100%)',
      card: '#FFFFFF',
      primary: '#D96B84',
      secondary: '#4A8EC2',
      accent: '#E39A3B',
      line: '#DCE6F5',
    },
  },
  {
    id: 'nusantara',
    label: 'Batik Nusantara',
    styleTag: 'Tenun & Emas',
    styleModel: 'nusantara',
    group: 'light',
    shortDesc: 'Gading hangat, aksen emas lembut & motif Kawung',
    isDark: false,
    defaultBg: 'batik-kawung',
    metaColor: '#F8F3E9',
    swatches: {
      bg: '#F8F3E9',
      card: '#FFFDF9',
      primary: '#8B4527',
      secondary: '#266150',
      accent: '#C28E2C',
      line: '#DECDB1',
    },
  },
  {
    id: 'sage',
    label: 'Hijau Teduh',
    styleTag: 'Botani Sejuk',
    styleModel: 'botanical',
    group: 'light',
    shortDesc: 'Nuansa daun eucalyptus sejuk & menenangkan mata',
    isDark: false,
    defaultBg: 'botanical-kia',
    metaColor: '#F3F8F5',
    swatches: {
      bg: '#F3F8F5',
      card: '#FFFFFF',
      primary: '#2A6B54',
      secondary: '#8C523E',
      accent: '#9E6E14',
      line: '#C8DACF',
    },
  },
  {
    id: 'celestial',
    label: 'Galaksi Bintang',
    styleTag: 'Dark Glass Aurora',
    styleModel: 'celestial',
    group: 'dark',
    shortDesc: 'Kaca malam berkilau lembut dengan langit berbintang',
    isDark: true,
    defaultBg: 'starry-crescent',
    metaColor: '#111428',
    swatches: {
      bg: 'linear-gradient(145deg, #10132A 0%, #1D1B42 55%, #12263A 100%)',
      card: 'rgba(30, 35, 68, 0.82)',
      primary: '#C4B5FD',
      secondary: '#6EE7D8',
      accent: '#FCD34D',
      line: 'rgba(196, 181, 253, 0.28)',
    },
  },
  {
    id: 'dark',
    label: 'Malam Hangat',
    styleTag: 'Gelap Hangat',
    styleModel: 'classic',
    group: 'dark',
    shortDesc: 'Gelap espresso hangat & nyaman sebelum tidur',
    isDark: true,
    defaultBg: 'serene-waves',
    metaColor: '#1C1917',
    swatches: {
      bg: '#1C1917',
      card: '#292524',
      primary: '#F4B8CD',
      secondary: '#94D2D6',
      accent: '#F7D488',
      line: '#574E47',
    },
  },
  {
    id: 'midnight',
    label: 'Malam Biru',
    styleTag: 'Gelap Sejuk',
    styleModel: 'classic',
    group: 'dark',
    shortDesc: 'Gelap biru tenang saat istirahat malam',
    isDark: true,
    defaultBg: 'starry-crescent',
    metaColor: '#121923',
    swatches: {
      bg: '#121923',
      card: '#1E2939',
      primary: '#8EC5EC',
      secondary: '#8CD4C4',
      accent: '#F4CE7E',
      line: '#42556E',
    },
  },
];

export const VALID_THEMES = [...THEME_OPTIONS.map((t) => t.id), 'system'];

export const BACKGROUND_OPTIONS = [
  {
    id: 'auto',
    label: 'Ikuti Tema',
    shortDesc: 'Otomatis sesuai motif khas tema terpilih',
  },
  {
    id: 'none',
    label: 'Polos Bersih',
    shortDesc: 'Latar polos minimalis untuk fokus baca maksimal',
  },
  {
    id: 'botanical-kia',
    label: 'Daun & Bunga KIA',
    shortDesc: 'Ranting daun eucalyptus & kelopak lembut di tepi layar',
  },
  {
    id: 'aurora-pastel',
    label: 'Aurora Cat Air',
    shortDesc: 'Sapuan warna cat air lembut, cocok untuk Kaca Embun',
  },
  {
    id: 'clouds-lullaby',
    label: 'Awan & Bintang',
    shortDesc: 'Awan lembut kamar bayi dengan kilau bintang tipis',
  },
  {
    id: 'batik-kawung',
    label: 'Motif Batik Kawung',
    shortDesc: 'Pola Kawung klasik Nusantara yang halus & anggun',
  },
  {
    id: 'starry-crescent',
    label: 'Bulan & Rasi Bintang',
    shortDesc: 'Bulan sabit, rasi bintang halus & pendar cahaya malam',
  },
  {
    id: 'journal-dots',
    label: 'Kertas Jurnal Titik',
    shortDesc: 'Pola titik buku catatan kehamilan dengan ornamen sudut',
  },
  {
    id: 'serene-waves',
    label: 'Gelombang Napas',
    shortDesc: 'Garis gelombang air tenang pengiring relaksasi bumil',
  },
  {
    id: 'islamic-arabesque',
    label: 'Geometris Tenang',
    shortDesc: 'Ornamen bintang delapan Islami yang tipis & teduh',
  },
];

export const VALID_BACKGROUNDS = BACKGROUND_OPTIONS.map((b) => b.id);

export const BG_INTENSITY_OPTIONS = [
  { id: 'soft', label: 'Lembut', desc: 'Samar & sangat ramah mata' },
  { id: 'vivid', label: 'Jelas', desc: 'Motif latar lebih terasa' },
];

export const VALID_BG_INTENSITIES = BG_INTENSITY_OPTIONS.map((i) => i.id);

const THEME_BY_ID = Object.fromEntries(THEME_OPTIONS.map((t) => [t.id, t]));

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

export function getStoredBackground() {
  if (typeof window === 'undefined') return 'auto';
  try {
    const val = localStorage.getItem(BG_STORAGE_KEY);
    if (VALID_BACKGROUNDS.includes(val)) return val;
  } catch {
    // ignore storage errors
  }
  return 'auto';
}

export function getStoredBgIntensity() {
  if (typeof window === 'undefined') return 'soft';
  try {
    const val = localStorage.getItem(BG_INTENSITY_STORAGE_KEY);
    if (VALID_BG_INTENSITIES.includes(val)) return val;
  } catch {
    // ignore storage errors
  }
  return 'soft';
}

export function resolveEffectiveTheme(mode) {
  if (mode && THEME_BY_ID[mode]) {
    return mode;
  }
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export function resolveEffectiveBackground(bgId, themeMode) {
  const effectiveTheme = resolveEffectiveTheme(themeMode ?? getStoredTheme());
  const selectedBg = bgId && VALID_BACKGROUNDS.includes(bgId) ? bgId : getStoredBackground();
  if (selectedBg === 'auto') {
    return THEME_BY_ID[effectiveTheme]?.defaultBg || 'botanical-kia';
  }
  return selectedBg;
}

function dispatchAppearanceEvent() {
  if (typeof window === 'undefined') return;
  const theme = getStoredTheme();
  const effectiveTheme = resolveEffectiveTheme(theme);
  const bg = getStoredBackground();
  const effectiveBg = resolveEffectiveBackground(bg, effectiveTheme);
  const intensity = getStoredBgIntensity();
  window.dispatchEvent(
    new CustomEvent(THEME_CHANGE_EVENT, {
      detail: { theme, effectiveTheme, bg, effectiveBg, intensity },
    }),
  );
}

export function previewAppearance({ theme, bg, intensity } = {}) {
  if (typeof document === 'undefined') return;
  const effectiveTheme = resolveEffectiveTheme(theme ?? getStoredTheme());
  const themeMeta = THEME_BY_ID[effectiveTheme] || THEME_BY_ID.light;
  const effectiveBg = resolveEffectiveBackground(bg ?? getStoredBackground(), effectiveTheme);
  const effectiveIntensity =
    intensity && VALID_BG_INTENSITIES.includes(intensity) ? intensity : getStoredBgIntensity();

  document.documentElement.setAttribute('data-theme', effectiveTheme);
  document.documentElement.setAttribute('data-color-scheme', themeMeta.isDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-style-model', themeMeta.styleModel || 'classic');
  document.documentElement.setAttribute('data-bg', effectiveBg);
  document.documentElement.setAttribute('data-bg-intensity', effectiveIntensity);

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', themeMeta.metaColor || '#FDF8F4');
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(THEME_CHANGE_EVENT, {
        detail: {
          theme: theme ?? getStoredTheme(),
          effectiveTheme,
          bg: bg ?? getStoredBackground(),
          effectiveBg,
          intensity: effectiveIntensity,
        },
      }),
    );
  }
}

export function previewTheme(mode) {
  previewAppearance({ theme: mode });
}

export function applyTheme(mode) {
  const valid = VALID_THEMES.includes(mode) ? mode : 'light';
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, valid);
    } catch {
      // ignore storage errors
    }
  }
  previewAppearance({ theme: valid });
  return valid;
}

export function applyBackground(bgId) {
  const valid = VALID_BACKGROUNDS.includes(bgId) ? bgId : 'auto';
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(BG_STORAGE_KEY, valid);
    } catch {
      // ignore storage errors
    }
  }
  previewAppearance({ bg: valid });
  return valid;
}

export function applyBgIntensity(intensity) {
  const valid = VALID_BG_INTENSITIES.includes(intensity) ? intensity : 'soft';
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(BG_INTENSITY_STORAGE_KEY, valid);
    } catch {
      // ignore storage errors
    }
  }
  previewAppearance({ intensity: valid });
  return valid;
}

export function initAppearance() {
  previewAppearance({
    theme: getStoredTheme(),
    bg: getStoredBackground(),
    intensity: getStoredBgIntensity(),
  });
  dispatchAppearanceEvent();
}
