import { useState } from 'react';
import { Calendar, Baby, Clock } from 'lucide-react';
import {
  formatLocalYMD,
  deriveHphtFromHpl,
  deriveHphtFromGestationAge,
  calculateDueDate,
  getCurrentWeek,
  getCurrentDay,
  formatDateID,
} from '../utils/pregnancyCalc';
import './DueDateMethodInput.css';

/**
 * Reusable 3-mode Pregnancy Start / Due Date selector:
 *  - 'hpht': Direct HPHT date
 *  - 'usg_hpl': Known HPL / EDD date from USG printout
 *  - 'gestation_age': Current gestational age (Minggu + Hari) when parent forgets HPHT
 */
export default function DueDateMethodInput({
  value = '',
  source = 'hpht',
  onChange,
  idPrefix = 'ddm',
  error = '',
}) {
  const todayYMD = formatLocalYMD(new Date());

  const [mode, setMode] = useState(
    source === 'usg_hpl' || source === 'gestation_age' ? source : 'hpht'
  );
  const [hplInput, setHplInput] = useState(() =>
    value ? formatLocalYMD(calculateDueDate(value)) : ''
  );
  const [ageWeeks, setAgeWeeks] = useState(() =>
    value ? String(getCurrentWeek(value)) : ''
  );
  const [ageDays, setAgeDays] = useState(() =>
    value ? String(getCurrentDay(value)) : '0'
  );

  const handleModeSwitch = (nextMode) => {
    setMode(nextMode);
    if (nextMode === 'usg_hpl' && value) {
      setHplInput(formatLocalYMD(calculateDueDate(value)));
    } else if (nextMode === 'gestation_age' && value) {
      setAgeWeeks(String(getCurrentWeek(value)));
      setAgeDays(String(getCurrentDay(value)));
    }
    if (onChange) {
      onChange(value, nextMode);
    }
  };

  const handleHphtChange = (nextHpht) => {
    if (onChange) {
      onChange(nextHpht, 'hpht');
    }
  };

  const handleHplChange = (nextHpl) => {
    setHplInput(nextHpl);
    const derivedHpht = deriveHphtFromHpl(nextHpl);
    if (onChange) {
      onChange(derivedHpht, 'usg_hpl');
    }
  };

  const handleAgeChange = (nextW, nextD) => {
    setAgeWeeks(nextW);
    setAgeDays(nextD);
    const derivedHpht = deriveHphtFromGestationAge({ weeks: nextW, days: nextD });
    if (onChange) {
      onChange(derivedHpht, 'gestation_age');
    }
  };

  const previewHpht =
    mode === 'hpht'
      ? value
      : mode === 'usg_hpl'
        ? deriveHphtFromHpl(hplInput)
        : deriveHphtFromGestationAge({ weeks: ageWeeks, days: ageDays });

  const hasValidPreview = Boolean(previewHpht);
  const previewDue = hasValidPreview ? calculateDueDate(previewHpht) : null;
  const previewWeek = hasValidPreview ? getCurrentWeek(previewHpht) : null;
  const previewDay = hasValidPreview ? getCurrentDay(previewHpht) : 0;

  return (
    <div className="ddm-wrap">
      <div className="ddm-modes" role="group" aria-label="Pilih cara menentukan usia kehamilan dan HPL">
        <button
          type="button"
          aria-pressed={mode === 'hpht'}
          className={`ddm-mode-btn ${mode === 'hpht' ? 'ddm-mode-btn--active' : ''}`}
          onClick={() => handleModeSwitch('hpht')}
        >
          <Calendar size={14} aria-hidden="true" />
          <span>Dari HPHT</span>
        </button>
        <button
          type="button"
          aria-pressed={mode === 'usg_hpl'}
          className={`ddm-mode-btn ${mode === 'usg_hpl' ? 'ddm-mode-btn--active' : ''}`}
          onClick={() => handleModeSwitch('usg_hpl')}
        >
          <Baby size={14} aria-hidden="true" />
          <span>HPL dari USG</span>
        </button>
        <button
          type="button"
          aria-pressed={mode === 'gestation_age'}
          className={`ddm-mode-btn ${mode === 'gestation_age' ? 'ddm-mode-btn--active' : ''}`}
          onClick={() => handleModeSwitch('gestation_age')}
        >
          <Clock size={14} aria-hidden="true" />
          <span>Usia Saat Ini</span>
        </button>
      </div>

      {mode === 'hpht' && (
        <div className="input-group">
          <label htmlFor={`${idPrefix}-hpht`}>Tanggal Hari Pertama Haid Terakhir (HPHT)</label>
          <input
            id={`${idPrefix}-hpht`}
            type="date"
            className={`input-field ${error ? 'input-field--error' : ''}`}
            value={value}
            onChange={(e) => handleHphtChange(e.target.value)}
            max={todayYMD}
          />
          <span className="ddm-help">
            Digunakan dengan rumus standar kehamilan 40 minggu (280 hari).
          </span>
        </div>
      )}

      {mode === 'usg_hpl' && (
        <div className="input-group">
          <label htmlFor={`${idPrefix}-hpl`}>Tanggal Perkiraan Lahir (HPL / EDD dari USG)</label>
          <input
            id={`${idPrefix}-hpl`}
            type="date"
            className={`input-field ${error ? 'input-field--error' : ''}`}
            value={hplInput}
            onChange={(e) => handleHplChange(e.target.value)}
          />
          <span className="ddm-help">
            Cocok bila lupa tanggal haid terakhir namun sudah punya tanggal HPL dari dokter/printout USG.
          </span>
        </div>
      )}

      {mode === 'gestation_age' && (
        <div>
          <div className="ddm-age-grid">
            <div className="input-group">
              <label htmlFor={`${idPrefix}-weeks`}>Usia Kandungan (Minggu)</label>
              <input
                id={`${idPrefix}-weeks`}
                type="number"
                min="1"
                max="42"
                className={`input-field tabular-nums ${error ? 'input-field--error' : ''}`}
                placeholder="cth: 20"
                value={ageWeeks}
                onChange={(e) => handleAgeChange(e.target.value, ageDays)}
              />
            </div>
            <div className="input-group">
              <label htmlFor={`${idPrefix}-days`}>+ Hari (0-6)</label>
              <input
                id={`${idPrefix}-days`}
                type="number"
                min="0"
                max="6"
                className="input-field tabular-nums"
                placeholder="0"
                value={ageDays}
                onChange={(e) => handleAgeChange(ageWeeks, e.target.value)}
              />
            </div>
          </div>
          <span className="ddm-help">
            Masukkan perkiraan usia kehamilan hari ini (misal 20 minggu 3 hari dari bidan atau dokter).
          </span>
        </div>
      )}

      {error && (
        <span className="input-error" role="alert">
          {error}
        </span>
      )}

      {hasValidPreview && previewDue && (
        <div className="ddm-preview tabular-nums">
          <div className="ddm-preview-row">
            <span>Perkiraan Lahir (HPL):</span>
            <strong>{formatDateID(previewDue)}</strong>
          </div>
          <div className="ddm-preview-row">
            <span>Usia Kehamilan:</span>
            <strong>Minggu {previewWeek}, Hari ke-{previewDay}</strong>
          </div>
          {mode !== 'hpht' && (
            <div className="ddm-preview-row ddm-preview-row--sub">
              <span>Patokan HPHT Ekuivalen:</span>
              <span>{formatDateID(previewHpht)}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
