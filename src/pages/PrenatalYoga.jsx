import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  Check,
  AlertTriangle,
  ShieldCheck,
  Dumbbell,
  Timer,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { YOGA_VARIATIONS, YOGA_POSES, YOGA_SAFETY_RULES } from '../data/prenatalYogaData';
import VisualGuideMedia from '../components/VisualGuideMedia';
import './PrenatalYoga.css';

function formatTimer(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function PrenatalYoga() {
  const navigate = useNavigate();
  const { pregnancyData } = useApp();
  const trimester = pregnancyData?.trimester?.number || 1;

  const [variation, setVariation] = useState('mat');
  const [completedPoses, setCompletedPoses] = useState([]);

  // Guided Timer state per selected pose
  const [timerPoseId, setTimerPoseId] = useState(null);
  const [remainingSec, setRemainingSec] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running || remainingSec <= 0) return undefined;
    const id = setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, remainingSec]);

  const activeVariationMeta = YOGA_VARIATIONS.find((v) => v.id === variation) || YOGA_VARIATIONS[0];
  const visiblePoses = useMemo(
    () => YOGA_POSES.filter((p) => p.variation === variation),
    [variation],
  );

  const handleStartPoseTimer = (pose) => {
    if (timerPoseId === pose.id) {
      setRunning((prev) => !prev);
      return;
    }
    setTimerPoseId(pose.id);
    setRemainingSec(pose.durationSec);
    setRunning(true);
  };

  const handleResetTimer = (pose) => {
    setTimerPoseId(pose.id);
    setRemainingSec(pose.durationSec);
    setRunning(false);
  };

  const togglePoseDone = (id) => {
    setCompletedPoses((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const timerPose = YOGA_POSES.find((p) => p.id === timerPoseId) || null;

  return (
    <div className="page-content py-page" id="prenatal-yoga-page">
      <header className="py-header animate-fade-in-up">
        <button type="button" className="py-back-btn" onClick={() => navigate(-1)} aria-label="Kembali">
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <div className="py-header__text">
          <span className="py-header__badge">
            <Dumbbell size={13} aria-hidden="true" />
            Yoga &amp; Variasi Alat
          </span>
          <h1>Yoga Prenatal Aman</h1>
          <p className="py-header__sub tabular-nums">
            Trimester {trimester} · {completedPoses.length}/{YOGA_POSES.length} gerakan dicoba sesi ini
          </p>
        </div>
      </header>

      {/* Equipment Variation Tabs */}
      <section className="py-variations" aria-label="Pilih variasi alat yoga">
        <div className="py-var-grid" role="tablist" aria-label="Variasi alat latihan">
          {YOGA_VARIATIONS.map((v) => {
            const active = variation === v.id;
            return (
              <button
                key={v.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`py-var-btn ${active ? 'py-var-btn--active' : ''}`}
                onClick={() => setVariation(v.id)}
              >
                {v.label}
              </button>
            );
          })}
        </div>
        <p className="py-var-desc card">{activeVariationMeta.shortDesc}</p>
      </section>

      {/* Active Guided Timer Strip */}
      {timerPose && (
        <section className="py-timer-bar card" aria-live="polite" aria-label="Timer gerakan yoga">
          <div className="py-timer-bar__info">
            <span className="py-timer-bar__eyebrow">
              <Timer size={13} aria-hidden="true" /> Timer Pose Aktif
            </span>
            <strong>{timerPose.name}</strong>
          </div>
          <div className="py-timer-bar__controls">
            <span className="py-timer-clock tabular-nums">{formatTimer(remainingSec)}</span>
            <button
              type="button"
              className="py-timer-icon-btn"
              onClick={() => setRunning((prev) => !prev)}
              aria-label={running ? 'Jeda timer' : 'Lanjutkan timer'}
            >
              {running ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            </button>
            <button
              type="button"
              className="py-timer-icon-btn"
              onClick={() => handleResetTimer(timerPose)}
              aria-label="Ulangi timer"
            >
              <RotateCcw size={16} aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {/* Poses List */}
      <div className="py-list">
        {visiblePoses.map((pose) => {
          const isDone = completedPoses.includes(pose.id);
          const isTiming = timerPoseId === pose.id;
          const suitableNow = pose.trimesters.includes(trimester);

          return (
            <article key={pose.id} className={`py-card card ${isDone ? 'py-card--done' : ''}`}>
              <div className="py-card__top">
                <div>
                  <div className="py-card__tags">
                    <span className="py-tag">{pose.repsLabel}</span>
                    <span className="py-tag py-tag--tm">
                      {suitableNow ? `Cocok TM ${trimester}` : `Fokus TM ${pose.trimesters.join(', ')}`}
                    </span>
                  </div>
                  <h2 className="py-card__title">{pose.name}</h2>
                  <span className="py-card__equip">Alat: {pose.equipment}</span>
                </div>

                <button
                  type="button"
                  className={`py-done-btn ${isDone ? 'py-done-btn--checked' : ''}`}
                  onClick={() => togglePoseDone(pose.id)}
                  aria-pressed={isDone}
                  aria-label={isDone ? `Batalkan selesai ${pose.name}` : `Tandai selesai ${pose.name}`}
                >
                  <Check size={16} strokeWidth={2.75} aria-hidden="true" />
                </button>
              </div>

              {(pose.visual || pose.visualGif) && (
                <VisualGuideMedia
                  gifSrc={pose.visualGif}
                  stillSrc={pose.visual}
                  alt={pose.visualAlt || pose.name}
                  className="py-card__img"
                />
              )}

              <p className="py-card__benefit">{pose.benefit}</p>

              <div className="py-card__steps">
                <strong>Langkah gerakan:</strong>
                <ol>
                  {pose.steps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ol>
              </div>

              <div className="py-card__caution">
                <AlertTriangle size={14} aria-hidden="true" />
                <span>{pose.safetyNote}</span>
              </div>

              <div className="py-card__actions">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => handleStartPoseTimer(pose)}
                >
                  {isTiming && running ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
                  <span className="tabular-nums">
                    {isTiming
                      ? running
                        ? `Jeda (${formatTimer(remainingSec)})`
                        : `Lanjut (${formatTimer(remainingSec)})`
                      : `Mulai Timer (${formatTimer(pose.durationSec)})`}
                  </span>
                </button>

                {isTiming && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => handleResetTimer(pose)}
                  >
                    <RotateCcw size={14} aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Safety Guardrails */}
      <section className="py-safety card" aria-label="Aturan aman yoga kehamilan">
        <div className="py-safety__head">
          <ShieldCheck size={18} aria-hidden="true" />
          <h2>Prinsip Aman Yoga &amp; Beban Ringan</h2>
        </div>
        <ul>
          {YOGA_SAFETY_RULES.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default PrenatalYoga;
