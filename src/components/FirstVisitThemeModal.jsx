import { useState } from 'react';
import {
  Sun,
  Moon,
  Leaf,
  CloudMoon,
  Monitor,
  Check,
  Sparkles,
  BookOpen,
  Cloud,
  Gem,
  Stars,
} from 'lucide-react';
import { THEME_OPTIONS, applyTheme, previewTheme, resolveEffectiveTheme } from '../utils/theme';
import './FirstVisitThemeModal.css';

const THEME_ICONS = {
  light: Sun,
  'glass-bloom': Sparkles,
  'paper-journal': BookOpen,
  'soft-clay': Cloud,
  nusantara: Gem,
  sage: Leaf,
  celestial: Stars,
  dark: Moon,
  midnight: CloudMoon,
};

const FEATURED_FIRST_VISIT_IDS = [
  'light',
  'glass-bloom',
  'paper-journal',
  'soft-clay',
  'nusantara',
  'celestial',
];

function FirstVisitThemeModal({ onComplete }) {
  const [selected, setSelected] = useState(() => resolveEffectiveTheme('system'));
  const featuredThemes = FEATURED_FIRST_VISIT_IDS.map((id) =>
    THEME_OPTIONS.find((t) => t.id === id),
  ).filter(Boolean);

  const handleSelect = (mode) => {
    setSelected(mode);
    previewTheme(mode);
  };

  const handleConfirm = () => {
    applyTheme(selected);
    onComplete?.(selected);
  };

  return (
    <div
      className="fv-theme-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fv-theme-title"
      aria-describedby="fv-theme-desc"
    >
      <div className="fv-theme-card card animate-scale-in">
        <div className="fv-theme-top">
          <div className="fv-theme-logo-wrap">
            <img
              src={`${import.meta.env.BASE_URL}icon-192.png`}
              alt="Logo Sahabat Bumil"
              width={48}
              height={48}
              className="fv-theme-logo"
            />
          </div>
          <span className="fv-theme-badge">
            <Sparkles size={13} aria-hidden="true" />
            <span>Selamat Datang di Sahabat Bumil</span>
          </span>
          <h2 id="fv-theme-title" className="fv-theme-title">
            Pilih Model Tampilan yang Paling Nyaman di Mata Mama
          </h2>
          <p id="fv-theme-desc" className="fv-theme-desc">
            Sentuh salah satu model tema di bawah untuk melihat pratinjau langsung. Tema &amp; latar belakang khusus bisa diganti kapan saja.
          </p>
        </div>

        <div className="fv-theme-grid" role="group" aria-label="Pilih preferensi tema tampilan">
          {featuredThemes.map((opt) => {
            const Icon = THEME_ICONS[opt.id] || Sun;
            const isActive = selected === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                className={`fv-theme-option ${isActive ? 'fv-theme-option--active' : ''}`}
                onClick={() => handleSelect(opt.id)}
                aria-pressed={isActive}
              >
                <div
                  className="fv-preview"
                  style={{ background: opt.swatches.bg }}
                  aria-hidden="true"
                >
                  <div className="fv-preview__bar" style={{ background: opt.swatches.primary }} />
                  <div
                    className="fv-preview__card"
                    style={{ background: opt.swatches.card, borderColor: opt.swatches.line }}
                  >
                    <span className="fv-preview__dot" style={{ background: opt.swatches.secondary }} />
                    <span className="fv-preview__line" style={{ background: opt.swatches.line }} />
                  </div>
                  <div
                    className="fv-preview__card fv-preview__card--sm"
                    style={{ background: opt.swatches.card, borderColor: opt.swatches.line }}
                  />
                </div>
                <div className="fv-option-meta">
                  <div className="fv-option-head">
                    <Icon size={14} aria-hidden="true" />
                    <strong>{opt.label}</strong>
                    {isActive && (
                      <span className="fv-option-check" aria-hidden="true">
                        <Check size={12} strokeWidth={3} />
                      </span>
                    )}
                  </div>
                  <span className="fv-option-sub">{opt.styleTag} · {opt.shortDesc}</span>
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className={`fv-system-btn ${selected === 'system' ? 'fv-system-btn--active' : ''}`}
          onClick={() => handleSelect('system')}
          aria-pressed={selected === 'system'}
        >
          <Monitor size={15} aria-hidden="true" />
          <span>Ikuti pengaturan tema HP secara otomatis</span>
          {selected === 'system' && <Check size={14} aria-hidden="true" />}
        </button>

        <button
          type="button"
          className="btn btn-primary btn-full fv-confirm-btn"
          onClick={handleConfirm}
        >
          <span>Mulai dengan Tampilan Ini</span>
        </button>
      </div>
    </div>
  );
}

export default FirstVisitThemeModal;
