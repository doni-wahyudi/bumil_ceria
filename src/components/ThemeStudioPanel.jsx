import { useState, useEffect } from 'react';
import {
  Palette,
  Image as ImageIcon,
  Check,
  Monitor,
  Sparkles,
  Sun,
  Moon,
  Leaf,
  CloudMoon,
  BookOpen,
  Cloud,
  Gem,
  Stars,
  ChevronDown,
} from 'lucide-react';
import {
  THEME_OPTIONS,
  BACKGROUND_OPTIONS,
  BG_INTENSITY_OPTIONS,
  THEME_CHANGE_EVENT,
  getStoredTheme,
  getStoredBackground,
  getStoredBgIntensity,
  resolveEffectiveTheme,
  applyTheme,
  applyBackground,
  applyBgIntensity,
} from '../utils/theme';
import { BackgroundMiniPreview } from './AppBackground';
import { hapticTap } from '../utils/haptics';
import './ThemeStudioPanel.css';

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

function ThemeStudioPanel({ defaultTab = 'themes', compact = false }) {
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [theme, setTheme] = useState(() => getStoredTheme());
  const [bg, setBg] = useState(() => getStoredBackground());
  const [intensity, setIntensity] = useState(() => getStoredBgIntensity());
  const [openGroups, setOpenGroups] = useState(() => {
    const effId = resolveEffectiveTheme(getStoredTheme());
    const effObj = THEME_OPTIONS.find((t) => t.id === effId) || THEME_OPTIONS[0];
    return {
      light: effObj.group === 'light',
      dark: effObj.group === 'dark',
    };
  });

  useEffect(() => {
    const sync = () => {
      setTheme(getStoredTheme());
      setBg(getStoredBackground());
      setIntensity(getStoredBgIntensity());
    };
    window.addEventListener(THEME_CHANGE_EVENT, sync);
    return () => window.removeEventListener(THEME_CHANGE_EVENT, sync);
  }, []);

  const toggleGroup = (groupKey) => {
    hapticTap();
    setOpenGroups((prev) => ({ ...prev, [groupKey]: !prev[groupKey] }));
  };

  const effectiveThemeId = resolveEffectiveTheme(theme);
  const effectiveThemeObj =
    THEME_OPTIONS.find((t) => t.id === effectiveThemeId) || THEME_OPTIONS[0];
  const currentBgObj =
    BACKGROUND_OPTIONS.find((b) => b.id === bg) || BACKGROUND_OPTIONS[0];

  const handleSelectTheme = (id) => {
    hapticTap();
    setTheme(applyTheme(id));
  };

  const handleSelectBg = (id) => {
    hapticTap();
    setBg(applyBackground(id));
  };

  const handleSelectIntensity = (id) => {
    hapticTap();
    setIntensity(applyBgIntensity(id));
  };

  const lightThemes = THEME_OPTIONS.filter((t) => t.group === 'light');
  const darkThemes = THEME_OPTIONS.filter((t) => t.group === 'dark');

  return (
    <div className={`tsp-wrap ${compact ? 'tsp-wrap--compact' : ''}`}>
      {/* Live Status Summary Pill */}
      <div className="tsp-status-row">
        <span className="tsp-status-pill">
          <Palette size={13} aria-hidden="true" />
          <span>{effectiveThemeObj.label}</span>
          <em className="tsp-status-tag">{effectiveThemeObj.styleTag}</em>
        </span>
        <span className="tsp-status-pill tsp-status-pill--bg">
          <ImageIcon size={13} aria-hidden="true" />
          <span>{currentBgObj.label}</span>
        </span>
      </div>

      {/* Tab Switcher: Model Tema vs Latar Belakang Khusus */}
      <div className="tsp-tabs" role="tablist" aria-label="Pilih pengaturan tema atau latar belakang">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'themes'}
          className={`tsp-tab ${activeTab === 'themes' ? 'tsp-tab--active' : ''}`}
          onClick={() => setActiveTab('themes')}
        >
          <Palette size={15} aria-hidden="true" />
          <span>Model Tema ({THEME_OPTIONS.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'backgrounds'}
          className={`tsp-tab ${activeTab === 'backgrounds' ? 'tsp-tab--active' : ''}`}
          onClick={() => setActiveTab('backgrounds')}
        >
          <ImageIcon size={15} aria-hidden="true" />
          <span>Latar Khusus ({BACKGROUND_OPTIONS.length})</span>
        </button>
      </div>

      {/* TAB 1: THEME MODELS (Collapsible Light & Dark Groups) */}
      {activeTab === 'themes' && (
        <div className="tsp-panel">
          <div className="tsp-group">
            <button
              type="button"
              className="tsp-group-toggle"
              aria-expanded={openGroups.light}
              onClick={() => toggleGroup('light')}
            >
              <span className="tsp-group-toggle__left">
                <Sun size={14} aria-hidden="true" />
                <span className="tsp-group-label">Tema Terang &amp; Artistik ({lightThemes.length})</span>
              </span>
              <ChevronDown
                size={16}
                className={`tsp-group-chevron ${openGroups.light ? 'tsp-group-chevron--open' : ''}`}
                aria-hidden="true"
              />
            </button>
            {openGroups.light && (
              <div className="tsp-theme-grid" role="group" aria-label="Pilihan tema terang dan artistik">
                {lightThemes.map((opt) => {
                  const Icon = THEME_ICONS[opt.id] || Sun;
                  const isActive = theme === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={isActive}
                      className={`tsp-theme-card ${isActive ? 'tsp-theme-card--active' : ''}`}
                      onClick={() => handleSelectTheme(opt.id)}
                    >
                      <div
                        className={`tsp-mockup tsp-mockup--${opt.styleModel}`}
                        style={{ background: opt.swatches.bg }}
                        aria-hidden="true"
                      >
                        <span className="tsp-mockup__tag" style={{ background: opt.swatches.primary }}>
                          {opt.styleTag}
                        </span>
                        <div
                          className="tsp-mockup__card"
                          style={{
                            background: opt.swatches.card,
                            borderColor: opt.swatches.line,
                          }}
                        >
                          <span className="tsp-mockup__title-line" style={{ background: opt.swatches.primary }} />
                          <div className="tsp-mockup__row">
                            <span className="tsp-mockup__dot" style={{ background: opt.swatches.secondary }} />
                            <span className="tsp-mockup__line" style={{ background: opt.swatches.line }} />
                          </div>
                        </div>
                      </div>

                      <div className="tsp-card-body">
                        <div className="tsp-card-head">
                          <Icon size={14} aria-hidden="true" />
                          <strong>{opt.label}</strong>
                          {isActive && (
                            <span className="tsp-check" aria-hidden="true">
                              <Check size={11} strokeWidth={3} />
                            </span>
                          )}
                        </div>
                        <span className="tsp-card-desc">{opt.shortDesc}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="tsp-group">
            <button
              type="button"
              className="tsp-group-toggle"
              aria-expanded={openGroups.dark}
              onClick={() => toggleGroup('dark')}
            >
              <span className="tsp-group-toggle__left">
                <Moon size={14} aria-hidden="true" />
                <span className="tsp-group-label">Tema Gelap &amp; Malam ({darkThemes.length})</span>
              </span>
              <ChevronDown
                size={16}
                className={`tsp-group-chevron ${openGroups.dark ? 'tsp-group-chevron--open' : ''}`}
                aria-hidden="true"
              />
            </button>
            {openGroups.dark && (
              <div className="tsp-theme-grid" role="group" aria-label="Pilihan tema gelap dan malam">
                {darkThemes.map((opt) => {
                  const Icon = THEME_ICONS[opt.id] || Moon;
                  const isActive = theme === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={isActive}
                      className={`tsp-theme-card ${isActive ? 'tsp-theme-card--active' : ''}`}
                      onClick={() => handleSelectTheme(opt.id)}
                    >
                      <div
                        className={`tsp-mockup tsp-mockup--${opt.styleModel}`}
                        style={{ background: opt.swatches.bg }}
                        aria-hidden="true"
                      >
                        <span
                          className="tsp-mockup__tag tsp-mockup__tag--dark"
                          style={{ background: opt.swatches.primary }}
                        >
                          {opt.styleTag}
                        </span>
                        <div
                          className="tsp-mockup__card"
                          style={{
                            background: opt.swatches.card,
                            borderColor: opt.swatches.line,
                          }}
                        >
                          <span className="tsp-mockup__title-line" style={{ background: opt.swatches.primary }} />
                          <div className="tsp-mockup__row">
                            <span className="tsp-mockup__dot" style={{ background: opt.swatches.secondary }} />
                            <span className="tsp-mockup__line" style={{ background: opt.swatches.line }} />
                          </div>
                        </div>
                      </div>

                      <div className="tsp-card-body">
                        <div className="tsp-card-head">
                          <Icon size={14} aria-hidden="true" />
                          <strong>{opt.label}</strong>
                          {isActive && (
                            <span className="tsp-check" aria-hidden="true">
                              <Check size={11} strokeWidth={3} />
                            </span>
                          )}
                        </div>
                        <span className="tsp-card-desc">{opt.shortDesc}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            aria-pressed={theme === 'system'}
            className={`tsp-system-btn ${theme === 'system' ? 'tsp-system-btn--active' : ''}`}
            onClick={() => handleSelectTheme('system')}
          >
            <Monitor size={15} aria-hidden="true" />
            <span>Ikuti Pengaturan HP (Otomatis)</span>
            {theme === 'system' && <Check size={14} aria-hidden="true" />}
          </button>
        </div>
      )}

      {/* TAB 2: CUSTOM BACKGROUNDS */}
      {activeTab === 'backgrounds' && (
        <div className="tsp-panel">
          <div className="tsp-intensity-bar">
            <span className="tsp-intensity-label">Kejelasan Motif Latar:</span>
            <div className="tsp-intensity-pills" role="group" aria-label="Pilih kejelasan motif latar">
              {BG_INTENSITY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={intensity === opt.id}
                  className={`tsp-intensity-btn ${intensity === opt.id ? 'tsp-intensity-btn--active' : ''}`}
                  onClick={() => handleSelectIntensity(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="tsp-bg-grid" role="group" aria-label="Pilih latar belakang khusus aplikasi">
            {BACKGROUND_OPTIONS.map((opt) => {
              const isActive = bg === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={isActive}
                  className={`tsp-bg-card ${isActive ? 'tsp-bg-card--active' : ''}`}
                  onClick={() => handleSelectBg(opt.id)}
                >
                  <BackgroundMiniPreview
                    bgId={opt.id}
                    themeDefaultBg={effectiveThemeObj.defaultBg}
                  />
                  <div className="tsp-card-body">
                    <div className="tsp-card-head">
                      <strong>{opt.label}</strong>
                      {isActive && (
                        <span className="tsp-check" aria-hidden="true">
                          <Check size={11} strokeWidth={3} />
                        </span>
                      )}
                    </div>
                    <span className="tsp-card-desc">{opt.shortDesc}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default ThemeStudioPanel;
