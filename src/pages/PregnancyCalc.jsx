import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calculator,
  Calendar,
  Check,
  Baby,
  Clock,
  Heart,
  Save,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { updateProfile } from '../utils/storage';
import {
  formatDateID,
  formatLocalYMD,
  deriveHphtFromHpl,
  deriveHphtFromGestationAge,
  calculateDueDate,
  getCurrentWeek,
  getCurrentDay,
} from '../utils/pregnancyCalc';
import './PregnancyCalc.css';

function PregnancyCalc() {
  const navigate = useNavigate();
  const { profile, refreshProfile } = useApp();

  const todayYMD = formatLocalYMD(new Date());
  const defaultHpht = profile?.hpht || todayYMD;

  const [calcMethod, setCalcMethod] = useState('hpht'); // 'hpht' | 'usg_hpl' | 'gestation_age' | 'usg'
  const [hphtDate, setHphtDate] = useState(defaultHpht);
  const [cycleLength, setCycleLength] = useState(28); // 21 - 35 days

  const [hplDate, setHplDate] = useState(() => formatLocalYMD(calculateDueDate(defaultHpht)));
  const [ageWeeks, setAgeWeeks] = useState(() => String(getCurrentWeek(defaultHpht)));
  const [ageDays, setAgeDays] = useState(() => String(getCurrentDay(defaultHpht)));

  const [usgDate, setUsgDate] = useState(todayYMD);
  const [usgWeeks, setUsgWeeks] = useState(8);
  const [usgDays, setUsgDays] = useState(0);

  const [appliedSuccess, setAppliedSuccess] = useState(false);

  const MS_PER_DAY = 24 * 60 * 60 * 1000;
  let calculatedDueDate = null;
  let calculatedHpht = null;
  let currentWeeks = 1;
  let currentRemainingDays = 0;
  let estimatedConception = null;
  let trimester2Date = null;
  let trimester3Date = null;
  let fullTermStartDate = null;
  let fullTermEndDate = null;

  if (calcMethod === 'hpht' && hphtDate) {
    const parts = hphtDate.split('-').map(Number);
    const hpht = new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1);
    const cycleAdjustment = (Number(cycleLength) || 28) - 28;
    const adjustedHpht = new Date(hpht.getTime() + cycleAdjustment * MS_PER_DAY);
    calculatedHpht = formatLocalYMD(adjustedHpht);
    calculatedDueDate = calculateDueDate(calculatedHpht);
    currentWeeks = getCurrentWeek(calculatedHpht);
    currentRemainingDays = getCurrentDay(calculatedHpht);
    estimatedConception = new Date(hpht.getTime() + (Number(cycleLength) - 14) * MS_PER_DAY);
  } else if (calcMethod === 'usg_hpl' && hplDate) {
    calculatedHpht = deriveHphtFromHpl(hplDate);
    if (calculatedHpht) {
      calculatedDueDate = calculateDueDate(calculatedHpht);
      currentWeeks = getCurrentWeek(calculatedHpht);
      currentRemainingDays = getCurrentDay(calculatedHpht);
      estimatedConception = new Date(calculatedDueDate.getTime() - 266 * MS_PER_DAY);
    }
  } else if (calcMethod === 'gestation_age' && ageWeeks) {
    calculatedHpht = deriveHphtFromGestationAge({ weeks: ageWeeks, days: ageDays });
    if (calculatedHpht) {
      calculatedDueDate = calculateDueDate(calculatedHpht);
      currentWeeks = getCurrentWeek(calculatedHpht);
      currentRemainingDays = getCurrentDay(calculatedHpht);
      estimatedConception = new Date(calculatedDueDate.getTime() - 266 * MS_PER_DAY);
    }
  } else if (calcMethod === 'usg' && usgDate) {
    calculatedHpht = deriveHphtFromGestationAge({
      weeks: usgWeeks,
      days: usgDays,
      referenceDate: usgDate,
    });
    if (calculatedHpht) {
      calculatedDueDate = calculateDueDate(calculatedHpht);
      currentWeeks = getCurrentWeek(calculatedHpht);
      currentRemainingDays = getCurrentDay(calculatedHpht);
      estimatedConception = new Date(calculatedDueDate.getTime() - 266 * MS_PER_DAY);
    }
  }

  if (calculatedHpht) {
    const baseParts = calculatedHpht.split('-').map(Number);
    const baseTime = new Date(baseParts[0], (baseParts[1] || 1) - 1, baseParts[2] || 1).getTime();
    trimester2Date = new Date(baseTime + 14 * 7 * MS_PER_DAY);
    trimester3Date = new Date(baseTime + 28 * 7 * MS_PER_DAY);
    fullTermStartDate = new Date(baseTime + 37 * 7 * MS_PER_DAY);
    fullTermEndDate = new Date(baseTime + 42 * 7 * MS_PER_DAY);
  }

  const handleApplyToProfile = async () => {
    if (!calculatedHpht) return;
    const mappedSource = calcMethod === 'usg' ? 'usg_hpl' : calcMethod;
    await updateProfile({
      hpht: calculatedHpht,
      hphtSource: mappedSource,
      clinicalContext: {
        ...(profile?.clinicalContext || {}),
        dateSource: mappedSource,
      },
    });
    await refreshProfile();
    setAppliedSuccess(true);
    setTimeout(() => setAppliedSuccess(false), 2500);
  };

  return (
    <div className="page-content calc-page" id="calc-page">
      {/* Header */}
      <header className="calc-header animate-fade-in-up">
        <button
          type="button"
          className="calc-back-btn"
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
          aria-label="Kembali"
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <div>
          <div className="calc-header-badge">
            <Calculator size={14} aria-hidden="true" />
            <span>Alat Medis</span>
          </div>
          <h1>Kalkulator HPL &amp; Usia Janin</h1>
        </div>
      </header>

      {appliedSuccess && (
        <div className="calc-alert-success animate-scale-in" role="status">
          <Check size={16} aria-hidden="true" />
          <span>Berhasil disimpan ke profil Sahabat Bumil Anda.</span>
        </div>
      )}

      {/* Method Switcher */}
      <div className="calc-methods animate-fade-in-up" style={{ animationDelay: '40ms' }} role="group" aria-label="Metode perhitungan HPL">
        <button
          type="button"
          aria-pressed={calcMethod === 'hpht'}
          className={`calc-method-btn ${calcMethod === 'hpht' ? 'calc-method-btn--active' : ''}`}
          onClick={() => setCalcMethod('hpht')}
        >
          <Calendar size={15} aria-hidden="true" />
          <span>Dari HPHT</span>
        </button>
        <button
          type="button"
          aria-pressed={calcMethod === 'usg_hpl'}
          className={`calc-method-btn ${calcMethod === 'usg_hpl' ? 'calc-method-btn--active' : ''}`}
          onClick={() => setCalcMethod('usg_hpl')}
        >
          <Baby size={15} aria-hidden="true" />
          <span>HPL dari USG</span>
        </button>
        <button
          type="button"
          aria-pressed={calcMethod === 'gestation_age'}
          className={`calc-method-btn ${calcMethod === 'gestation_age' ? 'calc-method-btn--active' : ''}`}
          onClick={() => setCalcMethod('gestation_age')}
        >
          <Clock size={15} aria-hidden="true" />
          <span>Usia Saat Ini</span>
        </button>
        <button
          type="button"
          aria-pressed={calcMethod === 'usg'}
          className={`calc-method-btn ${calcMethod === 'usg' ? 'calc-method-btn--active' : ''}`}
          onClick={() => setCalcMethod('usg')}
        >
          <Calculator size={15} aria-hidden="true" />
          <span>Hasil USG T1</span>
        </button>
      </div>

      {/* Input Form Card */}
      <section className="calc-input-card card animate-fade-in-up" style={{ animationDelay: '80ms' }}>
        {calcMethod === 'hpht' ? (
          <div>
            <div className="input-group">
              <label htmlFor="calc-hpht-date">Hari Pertama Haid Terakhir (HPHT)</label>
              <input
                id="calc-hpht-date"
                type="date"
                className="input-field"
                value={hphtDate}
                onChange={(e) => setHphtDate(e.target.value)}
                max={todayYMD}
              />
            </div>

            <div className="input-group" style={{ marginTop: '16px' }}>
              <div className="calc-cycle-label">
                <label htmlFor="calc-cycle-length">Panjang Rata-rata Siklus Haid</label>
                <span className="calc-cycle-value tabular-nums">{cycleLength} hari</span>
              </div>
              <input
                id="calc-cycle-length"
                type="range"
                min="21"
                max="35"
                step="1"
                value={cycleLength}
                onChange={(e) => setCycleLength(Number(e.target.value))}
                className="calc-range-slider"
              />
              <div className="calc-slider-hints tabular-nums">
                <span>Pendek (21 hari)</span>
                <span>Standar (28 hari)</span>
                <span>Panjang (35 hari)</span>
              </div>
            </div>
          </div>
        ) : calcMethod === 'usg_hpl' ? (
          <div>
            <div className="input-group">
              <label htmlFor="calc-usg-hpl-date">Tanggal HPL / EDD dari USG atau Dokter</label>
              <input
                id="calc-usg-hpl-date"
                type="date"
                className="input-field"
                value={hplDate}
                onChange={(e) => setHplDate(e.target.value)}
              />
            </div>
            <p className="text-xs text-secondary" style={{ marginTop: '10px' }}>
              Membantu orang tua yang lupa HPHT dan hanya mencatat tanggal perkiraan lahir (HPL) dari dokter atau printout USG.
            </p>
          </div>
        ) : calcMethod === 'gestation_age' ? (
          <div>
            <div className="calc-usg-row">
              <div className="input-group">
                <label htmlFor="calc-age-weeks">Usia Kandungan Saat Ini (Minggu)</label>
                <input
                  id="calc-age-weeks"
                  type="number"
                  min="1"
                  max="42"
                  className="input-field tabular-nums"
                  value={ageWeeks}
                  onChange={(e) => setAgeWeeks(e.target.value)}
                />
              </div>
              <div className="input-group">
                <label htmlFor="calc-age-days">+ Hari (0-6)</label>
                <input
                  id="calc-age-days"
                  type="number"
                  min="0"
                  max="6"
                  className="input-field tabular-nums"
                  value={ageDays}
                  onChange={(e) => setAgeDays(e.target.value)}
                />
              </div>
            </div>
            <p className="text-xs text-secondary" style={{ marginTop: '10px' }}>
              Masukkan usia kandungan hari ini (misal 20 minggu 3 hari) untuk menghitung HPL dan menyinkronkan kalender Sahabat Bumil.
            </p>
          </div>
        ) : (
          <div>
            <div className="input-group">
              <label htmlFor="calc-usg-date">Tanggal Pemeriksaan USG</label>
              <input
                id="calc-usg-date"
                type="date"
                className="input-field"
                value={usgDate}
                onChange={(e) => setUsgDate(e.target.value)}
                max={todayYMD}
              />
            </div>

            <div className="calc-usg-row" style={{ marginTop: '14px' }}>
              <div className="input-group">
                <label htmlFor="calc-usg-weeks">Usia Janin Saat USG (Minggu)</label>
                <input
                  id="calc-usg-weeks"
                  type="number"
                  min="4"
                  max="14"
                  className="input-field tabular-nums"
                  value={usgWeeks}
                  onChange={(e) => setUsgWeeks(e.target.value)}
                />
              </div>
              <div className="input-group">
                <label htmlFor="calc-usg-days">+ Hari</label>
                <input
                  id="calc-usg-days"
                  type="number"
                  min="0"
                  max="6"
                  className="input-field tabular-nums"
                  value={usgDays}
                  onChange={(e) => setUsgDays(e.target.value)}
                />
              </div>
            </div>
            <p className="text-xs text-secondary" style={{ marginTop: '10px' }}>
              USG Trimester 1 (usia 8-12 minggu) berdasarkan panjang CRL adalah metode paling akurat untuk menentukan HPL.
            </p>
          </div>
        )}
      </section>

      {/* Calculation Results Card */}
      {calculatedDueDate && (
        <section className="calc-results-section animate-fade-in-up" style={{ animationDelay: '120ms' }}>
          <div className="calc-hpl-card card">
            <div className="calc-hpl-badge">
              <Calendar size={14} aria-hidden="true" />
              <span>Hari Perkiraan Lahir (HPL)</span>
            </div>
            <h2 className="calc-hpl-date tabular-nums">{formatDateID(calculatedDueDate)}</h2>
            <p className="calc-hpl-sub tabular-nums">
              Usia Kehamilan Saat Ini: <strong>{currentWeeks} Minggu {currentRemainingDays} Hari</strong>
            </p>

            <button
              type="button"
              className="btn btn-primary btn-full calc-apply-btn"
              onClick={handleApplyToProfile}
            >
              <Save size={16} aria-hidden="true" />
              <span>Terapkan ke Profil Saya</span>
            </button>
          </div>

          <div className="calc-milestones card">
            <h3 className="calc-milestones-title">
              <Clock size={16} color="var(--color-secondary-dark)" aria-hidden="true" />
              <span>Milestone Penting Kehamilan</span>
            </h3>

            <div className="calc-milestone-rows">
              {estimatedConception && (
                <div className="calc-milestone-row">
                  <div className="calc-ms-label">
                    <Heart size={14} color="var(--color-primary)" aria-hidden="true" />
                    <span>Perkiraan Konsepsi (Pembuahan)</span>
                  </div>
                  <strong className="tabular-nums">{formatDateID(estimatedConception)}</strong>
                </div>
              )}

              {trimester2Date && (
                <div className="calc-milestone-row">
                  <div className="calc-ms-label">
                    <span>Masuk Trimester 2 (Minggu 14)</span>
                  </div>
                  <strong className="tabular-nums">{formatDateID(trimester2Date)}</strong>
                </div>
              )}

              {trimester3Date && (
                <div className="calc-milestone-row">
                  <div className="calc-ms-label">
                    <span>Masuk Trimester 3 (Minggu 28)</span>
                  </div>
                  <strong className="tabular-nums">{formatDateID(trimester3Date)}</strong>
                </div>
              )}

              {fullTermStartDate && fullTermEndDate && (
                <div className="calc-milestone-row calc-ms-aterm">
                  <div className="calc-ms-label">
                    <span>Rentang Siap Lahir (Aterm 37–42 Minggu)</span>
                  </div>
                  <strong className="tabular-nums">
                    {formatDateID(fullTermStartDate)} s/d {formatDateID(fullTermEndDate)}
                  </strong>
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default PregnancyCalc;
