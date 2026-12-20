/**
 * User-configurable reading font scale persisted in localStorage.
 * Applied via html[data-font-size="normal" | "comfort" | "large"].
 */

const FONT_SCALE_KEY = 'sahabat_bumil_font_scale';

export const FONT_SCALE_OPTIONS = [
  { id: 'normal', label: 'Normal', sample: 'Aa', desc: 'Standar' },
  { id: 'comfort', label: 'Nyaman', sample: 'Aa', desc: 'Sedikit besar' },
  { id: 'large', label: 'Besar', sample: 'Aa', desc: 'Mudah dibaca' },
];

export function getStoredFontScale() {
  try {
    const val = localStorage.getItem(FONT_SCALE_KEY);
    if (val === 'comfort' || val === 'large') return val;
  } catch {
    // Ignore storage restrictions
  }
  return 'normal';
}

export function applyFontScale(scale) {
  const clean = scale === 'comfort' || scale === 'large' ? scale : 'normal';
  try {
    localStorage.setItem(FONT_SCALE_KEY, clean);
  } catch {
    // Ignore storage restrictions
  }
  if (typeof document !== 'undefined') {
    if (clean === 'normal') {
      delete document.documentElement.dataset.fontSize;
    } else {
      document.documentElement.dataset.fontSize = clean;
    }
  }
  return clean;
}

export function initFontScale() {
  applyFontScale(getStoredFontScale());
}
