import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Footprints,
  Sun,
  Waves,
  HeartPulse,
  Wind,
  Check,
  Clock,
  Calendar,
  AlertTriangle,
  ShieldAlert,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Headphones,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  ACTIVITY_CATEGORIES,
  PREGNANCY_ACTIVITIES,
  EXERCISE_AVOID_LIST,
  EXERCISE_STOP_SIGNALS,
} from '../data/activitiesData';
import { formatLocalYMD } from '../utils/pregnancyCalc';
import { getYogaActivity, YOGA_ACTIVITY_EVENT } from '../utils/storage';
import { getYogaStats } from '../data/yogaActivityData';
import VisualGuideMedia from '../components/VisualGuideMedia';
import './Activities.css';

function getLogsKey(pregnancyId) {
  return `bumilceria_activity_logs_${pregnancyId || 'default'}`;
}

function loadActivityLogs(pregnancyId) {
  try {
    const raw = localStorage.getItem(getLogsKey(pregnancyId));
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveActivityLogs(pregnancyId, logs) {
  try {
    localStorage.setItem(getLogsKey(pregnancyId), JSON.stringify(logs));
  } catch {
    // Ignore storage quota restrictions cleanly
  }
}

function getCategoryIcon(id) {
  if (id === 'act-walk') return Footprints;
  if (id === 'act-sun') return Sun;
  if (id === 'act-swim') return Waves;
  if (id === 'act-breath') return Wind;
  return HeartPulse;
}

function Activities() {
  const navigate = useNavigate();
  const { pregnancyData, activePregnancyId, openAudioModal } = useApp();
  const baseUrl = import.meta.env.BASE_URL;

  const currentWeek = pregnancyData?.currentWeek || 1;
  const trimester = pregnancyData?.trimester?.number || 1;
  const todayStr = formatLocalYMD(new Date());

  const [category, setCategory] = useState('all');
  const [onlyForWeek, setOnlyForWeek] = useState(true);
  const [openDetailId, setOpenDetailId] = useState(null);
  const [logs, setLogs] = useState(() => loadActivityLogs(activePregnancyId));
  const [yogaActivity, setYogaActivity] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const loadYoga = () => {
      getYogaActivity().then((data) => {
        if (!cancelled) setYogaActivity(data);
      });
    };
    loadYoga();
    window.addEventListener(YOGA_ACTIVITY_EVENT, loadYoga);
    return () => {
      cancelled = true;
      window.removeEventListener(YOGA_ACTIVITY_EVENT, loadYoga);
    };
  }, [activePregnancyId]);

  const yogaStats = useMemo(
    () => (yogaActivity ? getYogaStats(yogaActivity, todayStr) : null),
    [yogaActivity, todayStr],
  );

  useEffect(() => {
    saveActivityLogs(activePregnancyId, logs);
  }, [activePregnancyId, logs]);

  const todayDoneIds = useMemo(() => {
    return Array.isArray(logs[todayStr]) ? logs[todayStr] : [];
  }, [logs, todayStr]);

  const visibleActivities = useMemo(() => {
    return PREGNANCY_ACTIVITIES.filter((act) => {
      if (category !== 'all' && act.category !== category) return false;
      if (onlyForWeek) {
        if (!act.trimesters.includes(trimester)) return false;
        if (act.minWeek && currentWeek < act.minWeek) return false;
      }
      return true;
    });
  }, [category, onlyForWeek, trimester, currentWeek]);

  const toggleDoneToday = (actId) => {
    setLogs((prev) => {
      const current = Array.isArray(prev[todayStr]) ? prev[todayStr] : [];
      const exists = current.includes(actId);
      const next = exists ? current.filter((x) => x !== actId) : [...current, actId];
      return { ...prev, [todayStr]: next };
    });
  };

  return (
    <div className="page-content act-page" id="activities-page">
      <header className="act-header animate-fade-in-up">
        <button type="button" className="act-back-btn" onClick={() => navigate(-1)} aria-label="Kembali">
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <div className="act-header__text">
          <span className="act-header__badge">
            <HeartPulse size={13} aria-hidden="true" />
            Rekomendasi Harian Bumil
          </span>
          <h1>Aktivitas &amp; Gerak Sehat</h1>
          <p className="act-header__sub tabular-nums">
            Trimester {trimester} (Minggu {currentWeek}) · {todayDoneIds.length} aktivitas dilakukan hari ini
          </p>
        </div>
      </header>

      {/* Dedicated Yoga Entry Card */}
      <button
        type="button"
        className="act-yoga-banner card"
        onClick={() => navigate('/prenatal-yoga')}
      >
        <img
          src={`${baseUrl}illustrations/tip-cat-cow.jpg`}
          alt="Ilustrasi Mama berlatih pose Yoga Cat-Cow"
          width={76}
          height={57}
          className="act-yoga-banner__img"
        />
        <div className="act-yoga-banner__body">
          <span className="act-yoga-banner__eyebrow tabular-nums">
            {yogaStats
              ? `Yoga Minggu Ini: ${yogaStats.daysPracticedThisWeek}/${yogaStats.weeklyGoal} hari${yogaActivity?.reminderEnabled && yogaActivity?.reminderTime ? ` · Pengingat ${yogaActivity.reminderTime}` : ''}`
              : 'Fitur Khusus'}
          </span>
          <strong>Yoga Prenatal &amp; Variasi Alat</strong>
          <span>Matras saja, Gym Ball, Bantal/Kursi, pengingat rutin &amp; catatan sesi</span>
        </div>
        <ChevronRight size={18} color="var(--color-text-tertiary)" aria-hidden="true" />
      </button>

      {/* Filters */}
      <section className="act-filters card" aria-label="Filter aktivitas kehamilan">
        <div className="act-pill-row" role="group" aria-label="Kategori aktivitas">
          {ACTIVITY_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={category === c.id}
              className={`act-chip ${category === c.id ? 'act-chip--active' : ''}`}
              onClick={() => setCategory(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>

        <label className="act-week-toggle">
          <input
            type="checkbox"
            checked={onlyForWeek}
            onChange={(e) => setOnlyForWeek(e.target.checked)}
          />
          <span>Sesuaikan dengan Trimester {trimester} (Minggu {currentWeek})</span>
        </label>
      </section>

      {/* Activities List */}
      {visibleActivities.length === 0 ? (
        <div className="act-empty card">
          <p>Tidak ada aktivitas di kategori ini untuk minggu ke-{currentWeek}. Nonaktifkan filter minggu untuk melihat semua panduan.</p>
        </div>
      ) : (
        <div className="act-list">
          {visibleActivities.map((act) => {
            const Icon = getCategoryIcon(act.id);
            const done = todayDoneIds.includes(act.id);
            const isOpen = openDetailId === act.id;
            return (
              <article key={act.id} className={`act-card card ${done ? 'act-card--done' : ''}`}>
                <div className="act-card__top">
                  <div className="act-card__icon" aria-hidden="true">
                    <Icon size={20} />
                  </div>
                  <div className="act-card__main">
                    <h2 className="act-card__title">{act.title}</h2>
                    <div className="act-card__meta tabular-nums">
                      <span>
                        <Clock size={12} aria-hidden="true" /> {act.duration}
                      </span>
                      <span>
                        <Calendar size={12} aria-hidden="true" /> {act.frequency}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`act-done-btn ${done ? 'act-done-btn--checked' : ''}`}
                    onClick={() => toggleDoneToday(act.id)}
                    aria-pressed={done}
                    aria-label={done ? `Batalkan selesai ${act.title}` : `Tandai selesai ${act.title} hari ini`}
                  >
                    {done && <Check size={15} strokeWidth={2.75} aria-hidden="true" />}
                    <span>{done ? 'Sudah' : 'Catat'}</span>
                  </button>
                </div>

                <p className="act-card__benefit">{act.benefit}</p>

                <div className="act-card__footer">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setOpenDetailId(isOpen ? null : act.id)}
                    aria-expanded={isOpen}
                    aria-controls={`act-detail-${act.id}`}
                  >
                    <span>Panduan &amp; Catatan Aman</span>
                    {isOpen ? <ChevronUp size={15} aria-hidden="true" /> : <ChevronDown size={15} aria-hidden="true" />}
                  </button>

                  {act.actionRoute && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => navigate(act.actionRoute)}
                    >
                      <span>{act.actionLabel}</span>
                      <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  )}

                  {act.actionModal === 'audio' && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={openAudioModal}
                    >
                      <Headphones size={14} aria-hidden="true" />
                      <span>{act.actionLabel}</span>
                    </button>
                  )}
                </div>

                {isOpen && (
                  <div id={`act-detail-${act.id}`} className="act-detail">
                    {(act.visual || act.visualGif) && (
                      <VisualGuideMedia
                        gifSrc={act.visualGif}
                        stillSrc={act.visual}
                        alt={`Ilustrasi ${act.title}`}
                        className="act-detail__img"
                      />
                    )}
                    <span className="act-detail__time">Waktu ideal: {act.bestTime}</span>
                    <div className="act-detail__block">
                      <strong>Cara melakukan dengan nyaman:</strong>
                      <ol>
                        {act.howTo.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ol>
                    </div>
                    <div className="act-detail__caution">
                      <AlertTriangle size={14} aria-hidden="true" />
                      <span>{act.caution}</span>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* ACOG Safety Notes */}
      <section className="act-safety card" aria-label="Panduan keamanan aktivitas fisik">
        <div className="act-safety__head">
          <ShieldAlert size={18} aria-hidden="true" />
          <h2>Sinyal Harus Berhenti &amp; Hindari Dulu</h2>
        </div>
        <div className="act-safety__col">
          <strong>Segera hentikan aktivitas &amp; istirahat bila muncul:</strong>
          <ul>
            {EXERCISE_STOP_SIGNALS.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
        <div className="act-safety__col">
          <strong>Aktivitas yang sebaiknya dihindari saat hamil:</strong>
          <ul>
            {EXERCISE_AVOID_LIST.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
        <p className="act-safety__ref">
          Rujukan: ACOG Physical Activity &amp; Exercise During Pregnancy, WHO, &amp; Buku KIA Kemenkes RI. Sesuaikan intensitas dengan kondisi medis pribadi dari Sp.OG/bidan (mis. kehamilan risiko tinggi atau plasenta previa memerlukan istirahat khusus).
        </p>
      </section>
    </div>
  );
}

export default Activities;
