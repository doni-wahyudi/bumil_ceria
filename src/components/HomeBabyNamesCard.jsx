import { useState, useEffect, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  CURATED_COMBOS,
  FAVORITE_TAG_OPTIONS,
  NAME_GENDERS,
  NAME_STYLES,
} from '../data/babyNamesData';
import {
  BABY_NAMES_UPDATED_EVENT,
  isBabyNameSaved,
  loadSavedBabyNames,
  saveBabyNamesList,
  toggleBabyNameFavorite,
} from '../utils/babyNamesStorage';
import { hapticTap, hapticSuccess } from '../utils/haptics';
import './HomeBabyNamesCard.css';

function getGenderLabel(gender) {
  if (gender === 'boy') return 'Putra';
  if (gender === 'girl') return 'Putri';
  return 'Unisex';
}

function getStyleLabel(styleId) {
  const found = NAME_STYLES.find((s) => s.id === styleId);
  return found ? found.label : '';
}

function getTagLabel(tagId) {
  const found = FAVORITE_TAG_OPTIONS.find((t) => t.id === tagId);
  return found ? found.label : 'Favorit';
}

function HomeBabyNamesCard({
  activePregnancyId,
  onOpenAll,
}) {
  const [savedState, setSavedState] = useState(() => ({
    pid: activePregnancyId,
    list: loadSavedBabyNames(activePregnancyId),
  }));
  const [mode, setMode] = useState(() =>
    loadSavedBabyNames(activePregnancyId).length > 0 ? 'favorites' : 'inspire',
  );
  const [genderFilter, setGenderFilter] = useState('all');
  const [comboOffset, setComboOffset] = useState(() => new Date().getDate());

  const favorites = useMemo(
    () =>
      savedState.pid === activePregnancyId
        ? savedState.list
        : loadSavedBabyNames(activePregnancyId),
    [savedState, activePregnancyId],
  );

  useEffect(() => {
    const syncNames = () => {
      setSavedState({
        pid: activePregnancyId,
        list: loadSavedBabyNames(activePregnancyId),
      });
    };
    window.addEventListener(BABY_NAMES_UPDATED_EVENT, syncNames);
    return () => window.removeEventListener(BABY_NAMES_UPDATED_EVENT, syncNames);
  }, [activePregnancyId]);

  const filteredCombos = useMemo(() => {
    if (genderFilter === 'all') return CURATED_COMBOS;
    return CURATED_COMBOS.filter((c) => c.gender === genderFilter || c.gender === 'unisex');
  }, [genderFilter]);

  const activeIdx =
    filteredCombos.length > 0
      ? ((comboOffset % filteredCombos.length) + filteredCombos.length) % filteredCombos.length
      : 0;
  const currentCombo = filteredCombos[activeIdx] || CURATED_COMBOS[0];
  const currentSaved = currentCombo ? isBabyNameSaved(favorites, currentCombo.fullName) : false;

  const handlePrev = () => {
    hapticTap();
    setComboOffset((prev) => prev - 1);
  };

  const handleNext = () => {
    hapticTap();
    setComboOffset((prev) => prev + 1);
  };

  const handleToggleFavorite = () => {
    if (!currentCombo) return;
    const willSave = !currentSaved;
    const next = toggleBabyNameFavorite(activePregnancyId, currentCombo);
    setSavedState({ pid: activePregnancyId, list: next });
    if (willSave) hapticSuccess();
    else hapticTap();
  };

  const handleRemoveFavorite = (id) => {
    hapticTap();
    const next = favorites.filter((item) => item.id !== id);
    saveBabyNamesList(activePregnancyId, next);
    setSavedState({ pid: activePregnancyId, list: next });
    if (next.length === 0) setMode('inspire');
  };

  const effectiveMode = mode === 'favorites' && favorites.length > 0 ? 'favorites' : 'inspire';

  return (
    <section
      className="home-baby-names-card card"
      aria-label="Inspirasi dan favorit nama bayi"
    >
      <div className="hbn-head">
        <div className="hbn-badge">
          <Heart size={14} aria-hidden="true" />
          <span>Nama Si Kecil</span>
          {favorites.length > 0 && (
            <span className="hbn-badge__count tabular-nums">{favorites.length}</span>
          )}
        </div>

        <button
          type="button"
          className="hbn-all-btn"
          onClick={onOpenAll}
        >
          <span>Semua</span>
          <ChevronRight size={15} aria-hidden="true" />
        </button>
      </div>

      {favorites.length > 0 && (
        <div className="hbn-mode-tabs" role="tablist" aria-label="Tampilan nama bayi di beranda">
          <button
            type="button"
            role="tab"
            aria-selected={effectiveMode === 'favorites'}
            className={`hbn-mode-tab ${effectiveMode === 'favorites' ? 'hbn-mode-tab--active' : ''}`}
            onClick={() => {
              hapticTap();
              setMode('favorites');
            }}
          >
            <span>Favorit ({favorites.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={effectiveMode === 'inspire'}
            className={`hbn-mode-tab ${effectiveMode === 'inspire' ? 'hbn-mode-tab--active' : ''}`}
            onClick={() => {
              hapticTap();
              setMode('inspire');
            }}
          >
            <Sparkles size={13} aria-hidden="true" />
            <span>Inspirasi</span>
          </button>
        </div>
      )}

      {effectiveMode === 'inspire' && currentCombo && (
        <div className="hbn-inspire">
          <div className="hbn-filters" role="group" aria-label="Filter gender nama bayi">
            {NAME_GENDERS.map((g) => (
              <button
                key={g.id}
                type="button"
                aria-pressed={genderFilter === g.id}
                className={`hbn-filter-chip ${genderFilter === g.id ? 'hbn-filter-chip--active' : ''}`}
                onClick={() => {
                  hapticTap();
                  setGenderFilter(g.id);
                }}
              >
                {g.label}
              </button>
            ))}
          </div>

          <div className="hbn-combo-box">
            <div className="hbn-combo-meta">
              <span className={`hbn-pill hbn-pill--${currentCombo.gender}`}>
                {getGenderLabel(currentCombo.gender)}
              </span>
              {currentCombo.style && (
                <span className="hbn-pill">{getStyleLabel(currentCombo.style)}</span>
              )}
              <span className="hbn-counter tabular-nums">
                {activeIdx + 1}/{filteredCombos.length}
              </span>
            </div>

            <h3 className="hbn-combo-name">{currentCombo.fullName}</h3>
            {currentCombo.nickname && (
              <p className="hbn-combo-nick">Panggilan: <strong>{currentCombo.nickname}</strong></p>
            )}
            <p className="hbn-combo-meaning">{currentCombo.meaningSummary}</p>
          </div>

          <div className="hbn-actions">
            <div className="hbn-nav-pair">
              <button
                type="button"
                className="hbn-nav-btn"
                onClick={handlePrev}
                aria-label="Nama sebelumnya"
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="hbn-nav-btn"
                onClick={handleNext}
                aria-label="Nama berikutnya"
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              className={`hbn-fav-btn ${currentSaved ? 'hbn-fav-btn--saved' : ''}`}
              onClick={handleToggleFavorite}
              aria-pressed={currentSaved}
            >
              <Heart
                size={15}
                fill={currentSaved ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              <span>{currentSaved ? 'Tersimpan' : 'Simpan Favorit'}</span>
            </button>
          </div>
        </div>
      )}

      {effectiveMode === 'favorites' && (
        <div className="hbn-fav-list">
          {favorites.slice(0, 3).map((item) => (
            <div key={item.id} className="hbn-fav-item">
              <div className="hbn-fav-item__body">
                <div className="hbn-fav-item__top">
                  <strong>{item.fullName}</strong>
                  <span className="hbn-pill">{getTagLabel(item.tag)}</span>
                </div>
                {item.meaningSummary && (
                  <p className="hbn-fav-item__meaning">{item.meaningSummary}</p>
                )}
              </div>
              <button
                type="button"
                className="hbn-fav-del"
                onClick={() => handleRemoveFavorite(item.id)}
                aria-label={`Hapus ${item.fullName} dari favorit`}
              >
                <Trash2 size={15} aria-hidden="true" />
              </button>
            </div>
          ))}
          {favorites.length > 3 && (
            <button
              type="button"
              className="btn btn-secondary btn-full btn-sm hbn-more-btn"
              onClick={onOpenAll}
            >
              Lihat +{favorites.length - 3} favorit lainnya
            </button>
          )}
        </div>
      )}
    </section>
  );
}

export default HomeBabyNamesCard;
