import { useState, useEffect, useMemo, useRef } from 'react';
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
  Bell,
  BellOff,
  CalendarPlus,
  Flame,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  ClipboardCheck,
  Clock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { YOGA_VARIATIONS, YOGA_POSES, YOGA_SAFETY_RULES } from '../data/prenatalYogaData';
import {
  DEFAULT_YOGA_ACTIVITY,
  YOGA_WEEKDAYS,
  YOGA_FEELINGS,
  getYogaStats,
} from '../data/yogaActivityData';
import {
  YOGA_ACTIVITY_EVENT,
  getYogaActivity,
  saveYogaActivity,
  toggleYogaPoseToday,
  logYogaSession,
  deleteYogaSession,
} from '../utils/storage';
import {
  getNotificationPermission,
  isNotificationSupported,
  requestNotificationPermission,
} from '../utils/supplementNotifications';
import { exportYogaReminderToCalendar } from '../utils/calendarExport';
import { formatLocalYMD, formatDateID } from '../utils/pregnancyCalc';
import { hapticSuccess, hapticTap } from '../utils/haptics';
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
  const todayStr = formatLocalYMD(new Date());

  const [variation, setVariation] = useState('mat');
  const [yogaData, setYogaData] = useState(DEFAULT_YOGA_ACTIVITY);
  const [showReminderSettings, setShowReminderSettings] = useState(false);
  const [showLogForm, setShowLogForm] = useState(false);
  const [notifPerm, setNotifPerm] = useState(() => getNotificationPermission());
  const [feedbackMsg, setFeedbackMsg] = useState('');

  // Session Log Form state
  const [sessionDuration, setSessionDuration] = useState('15');
  const [sessionFeeling, setSessionFeeling] = useState('segar');
  const [sessionNote, setSessionNote] = useState('');

  // Guided Timer state per selected pose
  const [timerPoseId, setTimerPoseId] = useState(null);
  const [remainingSec, setRemainingSec] = useState(0);
  const [running, setRunning] = useState(false);
  const timerPoseIdRef = useRef(null);

  useEffect(() => {
    timerPoseIdRef.current = timerPoseId;
  }, [timerPoseId]);

  useEffect(() => {
    let cancelled = false;
    const syncYoga = () => {
      getYogaActivity().then((saved) => {
        if (!cancelled) setYogaData(saved || DEFAULT_YOGA_ACTIVITY);
      });
    };
    syncYoga();
    window.addEventListener(YOGA_ACTIVITY_EVENT, syncYoga);
    return () => {
      cancelled = true;
      window.removeEventListener(YOGA_ACTIVITY_EVENT, syncYoga);
    };
  }, []);

  const showTempFeedback = (msg) => {
    setFeedbackMsg(msg);
    window.setTimeout(() => setFeedbackMsg(''), 3400);
  };

  useEffect(() => {
    if (!running || remainingSec <= 0) return undefined;
    const id = setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          setRunning(false);
          const finishedId = timerPoseIdRef.current;
          if (finishedId) {
            hapticSuccess();
            toggleYogaPoseToday(todayStr, finishedId, true).then((updated) => {
              setYogaData(updated);
              showTempFeedback('Selesai! Pose otomatis ditandai sudah dicoba hari ini.');
            });
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, remainingSec, todayStr]);

  const stats = useMemo(() => getYogaStats(yogaData, todayStr), [yogaData, todayStr]);
  const completedPoses = stats.posesToday;

  const activeVariationMeta =
    YOGA_VARIATIONS.find((v) => v.id === variation) || YOGA_VARIATIONS[0];
  const visiblePoses = useMemo(
    () => YOGA_POSES.filter((p) => p.variation === variation),
    [variation],
  );

  const handleStartPoseTimer = (pose) => {
    hapticTap();
    if (timerPoseId === pose.id) {
      setRunning((prev) => !prev);
      return;
    }
    setTimerPoseId(pose.id);
    setRemainingSec(pose.durationSec);
    setRunning(true);
  };

  const handleResetTimer = (pose) => {
    hapticTap();
    setTimerPoseId(pose.id);
    setRemainingSec(pose.durationSec);
    setRunning(false);
  };

  const handleTogglePoseDone = async (id) => {
    const wasDone = completedPoses.includes(id);
    const updated = await toggleYogaPoseToday(todayStr, id);
    setYogaData(updated);
    if (!wasDone) {
      hapticSuccess();
    } else {
      hapticTap();
    }
  };

  const handleUpdateReminder = async (patch) => {
    hapticTap();
    const updated = await saveYogaActivity(patch);
    setYogaData(updated);
  };

  const handleToggleDay = async (dayNum) => {
    const currentDays = Array.isArray(yogaData.reminderDays) ? yogaData.reminderDays : [];
    const exists = currentDays.includes(dayNum);
    const nextDays = exists
      ? currentDays.filter((d) => d !== dayNum)
      : [...currentDays, dayNum];
    await handleUpdateReminder({ reminderDays: nextDays });
  };

  const handleEnableNotifications = async () => {
    hapticTap();
    const perm = await requestNotificationPermission();
    setNotifPerm(perm);
    if (perm === 'granted') {
      showTempFeedback('Notifikasi pengingat yoga aktif di perangkat ini.');
    } else if (perm === 'denied') {
      showTempFeedback('Izin notifikasi diblokir browser. Pakai ekspor Kalender (.ics) ya Ma.');
    }
  };

  const handleExportCalendar = () => {
    hapticTap();
    const ok = exportYogaReminderToCalendar({
      timeStr: yogaData.reminderTime || '07:30',
      days: yogaData.reminderDays,
    });
    if (ok) {
      showTempFeedback('Jadwal yoga (.ics) diunduh. Buka file untuk simpan alarm kalender.');
    }
  };

  const openLogSessionForm = () => {
    hapticTap();
    const estimatedSec = completedPoses.reduce((sum, pid) => {
      const found = YOGA_POSES.find((p) => p.id === pid);
      return sum + (found?.durationSec || 90);
    }, 0);
    const estimatedMin = Math.max(5, Math.round(estimatedSec / 60) || 15);
    setSessionDuration(String(estimatedMin));
    setShowLogForm((prev) => !prev);
  };

  const handleSaveSession = async (e) => {
    e.preventDefault();
    hapticSuccess();
    const poseNames = completedPoses
      .map((pid) => YOGA_POSES.find((p) => p.id === pid)?.name)
      .filter(Boolean);

    const updated = await logYogaSession({
      date: todayStr,
      durationMin: Number(sessionDuration) || 15,
      poseIds: completedPoses,
      poseNames,
      variation,
      feeling: sessionFeeling,
      note: sessionNote,
    });
    setYogaData(updated);
    setSessionNote('');
    setShowLogForm(false);
    showTempFeedback('Hebat Ma! Sesi yoga hari ini berhasil dicatat ke riwayat aktivitas.');
  };

  const handleDeleteSession = async (sessionId) => {
    hapticTap();
    const updated = await deleteYogaSession(sessionId);
    setYogaData(updated);
  };

  const scheduledDaysLabel = useMemo(() => {
    const days = Array.isArray(yogaData.reminderDays) ? yogaData.reminderDays : [];
    if (days.length === 7) return 'Setiap hari';
    if (days.length === 0) return 'Belum pilih hari';
    return YOGA_WEEKDAYS.filter((w) => days.includes(w.day))
      .map((w) => w.short)
      .join(', ');
  }, [yogaData.reminderDays]);

  const timerPose = YOGA_POSES.find((p) => p.id === timerPoseId) || null;
  const recentSessions = (yogaData.sessions || []).slice(0, 8);

  return (
    <div className="page-content py-page" id="prenatal-yoga-page">
      <header className="py-header animate-fade-in-up">
        <button
          type="button"
          className="py-back-btn"
          onClick={() => navigate(-1)}
          aria-label="Kembali"
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <div className="py-header__text">
          <span className="py-header__badge">
            <Dumbbell size={13} aria-hidden="true" />
            Yoga &amp; Variasi Alat
          </span>
          <h1>Yoga Prenatal Aman</h1>
          <p className="py-header__sub tabular-nums">
            Trimester {trimester} · {completedPoses.length}/{YOGA_POSES.length} pose dicoba hari ini
          </p>
        </div>
      </header>

      {/* Yoga Activity Progress & Reminder Card */}
      <section className="py-tracker-card card animate-fade-in-up" aria-label="Target dan pengingat yoga">
        <div className="py-tracker-head">
          <div>
            <span className="py-tracker-eyebrow">
              <Sparkles size={12} aria-hidden="true" />
              Aktivitas Yoga Minggu Ini
            </span>
            <div className="py-tracker-metrics tabular-nums">
              <strong>
                {stats.goalProgressCount}/{stats.weeklyGoal}
              </strong>{' '}
              hari latihan
              {stats.minutesThisWeek > 0 && <span> · {stats.minutesThisWeek} mnt</span>}
              {stats.streakDays > 0 && (
                <span className="py-streak-pill" title="Hari berturut-turut latihan yoga">
                  <Flame size={12} aria-hidden="true" />
                  {stats.streakDays} hr
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            className={`py-gear-btn ${showReminderSettings ? 'py-gear-btn--open' : ''}`}
            onClick={() => {
              hapticTap();
              setShowReminderSettings((prev) => !prev);
            }}
            aria-expanded={showReminderSettings}
            aria-controls="py-reminder-settings"
            aria-label="Atur pengingat yoga"
          >
            <SlidersHorizontal size={16} aria-hidden="true" />
          </button>
        </div>

        {/* 7-Day Activity Strip */}
        <div className="py-week-strip" aria-label="Progres latihan Senin sampai Minggu">
          {stats.weekDaysStatus.map((d) => (
            <div
              key={d.date}
              className={`py-week-day ${d.isToday ? 'py-week-day--today' : ''} ${
                d.done ? 'py-week-day--done' : d.scheduled ? 'py-week-day--scheduled' : ''
              }`}
            >
              <span className="py-week-day__dot" aria-hidden="true">
                {d.done ? <Check size={12} strokeWidth={3} /> : d.scheduled ? '•' : ''}
              </span>
              <span className="py-week-day__label">{d.short}</span>
            </div>
          ))}
        </div>

        {/* Reminder pill + Log session trigger */}
        <div className="py-tracker-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm py-log-trigger-btn"
            onClick={openLogSessionForm}
          >
            <ClipboardCheck size={15} aria-hidden="true" />
            <span>
              {showLogForm
                ? 'Tutup Form Catat Sesi'
                : completedPoses.length > 0
                  ? `Simpan Sesi (${completedPoses.length} pose)`
                  : 'Catat Sesi Yoga'}
            </span>
          </button>

          <button
            type="button"
            className="py-reminder-pill tabular-nums"
            onClick={() => {
              hapticTap();
              setShowReminderSettings((prev) => !prev);
            }}
            aria-expanded={showReminderSettings}
          >
            {yogaData.reminderEnabled ? (
              <Bell size={14} aria-hidden="true" />
            ) : (
              <BellOff size={14} aria-hidden="true" />
            )}
            <span>
              {yogaData.reminderEnabled
                ? `${yogaData.reminderTime || '07:30'} · ${scheduledDaysLabel}`
                : 'Pengingat mati'}
            </span>
          </button>
        </div>

        {feedbackMsg && (
          <p className="py-feedback-banner" role="status" aria-live="polite">
            {feedbackMsg}
          </p>
        )}

        {/* Collapsible Reminder Settings Drawer */}
        {showReminderSettings && (
          <div id="py-reminder-settings" className="py-settings-panel animate-scale-in">
            <div className="py-settings-row">
              <label htmlFor="py-rem-toggle" className="py-settings-label">
                <span>Pengingat Yoga Rutin</span>
                <small>Tampil di aplikasi &amp; notifikasi pada jam latihan pilihan Mama</small>
              </label>
              <button
                id="py-rem-toggle"
                type="button"
                role="switch"
                aria-checked={Boolean(yogaData.reminderEnabled)}
                className={`py-switch ${yogaData.reminderEnabled ? 'py-switch--on' : ''}`}
                onClick={() =>
                  handleUpdateReminder({ reminderEnabled: !yogaData.reminderEnabled })
                }
              >
                <span className="py-switch__thumb" />
              </button>
            </div>

            {yogaData.reminderEnabled && (
              <>
                <div className="py-settings-row">
                  <label htmlFor="py-rem-time" className="py-settings-label">
                    <span>Jam Latihan</span>
                    <small>Pagi setelah sarapan ringan atau sore sebelum mandi</small>
                  </label>
                  <input
                    id="py-rem-time"
                    type="time"
                    className="py-time-input tabular-nums"
                    value={yogaData.reminderTime || '07:30'}
                    onChange={(e) =>
                      handleUpdateReminder({ reminderTime: e.target.value || '07:30' })
                    }
                  />
                </div>

                <div className="py-settings-block">
                  <span className="py-settings-label-title">Hari Pengingat</span>
                  <div className="py-day-chips" role="group" aria-label="Pilih hari latihan yoga">
                    {YOGA_WEEKDAYS.map((w) => {
                      const active = (yogaData.reminderDays || []).includes(w.day);
                      return (
                        <button
                          key={w.day}
                          type="button"
                          aria-pressed={active}
                          className={`py-day-chip ${active ? 'py-day-chip--active' : ''}`}
                          onClick={() => handleToggleDay(w.day)}
                        >
                          {w.short}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="py-settings-row">
                  <span className="py-settings-label">
                    <span>Target Mingguan</span>
                    <small>Rekomendasi aman bumil: 3–5 kali per minggu</small>
                  </span>
                  <div className="py-goal-stepper tabular-nums">
                    <button
                      type="button"
                      className="py-step-btn"
                      onClick={() =>
                        handleUpdateReminder({
                          weeklyGoal: Math.max(1, (Number(yogaData.weeklyGoal) || 3) - 1),
                        })
                      }
                      aria-label="Kurangi target mingguan"
                    >
                      -
                    </button>
                    <span>{stats.weeklyGoal}x</span>
                    <button
                      type="button"
                      className="py-step-btn"
                      onClick={() =>
                        handleUpdateReminder({
                          weeklyGoal: Math.min(7, (Number(yogaData.weeklyGoal) || 3) + 1),
                        })
                      }
                      aria-label="Tambah target mingguan"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="py-settings-btns">
                  {isNotificationSupported() && notifPerm !== 'granted' && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm py-util-btn"
                      onClick={handleEnableNotifications}
                    >
                      <Bell size={14} aria-hidden="true" />
                      <span>
                        {notifPerm === 'denied' ? 'Notifikasi Diblokir' : 'Aktifkan Notifikasi HP'}
                      </span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm py-util-btn"
                    onClick={handleExportCalendar}
                  >
                    <CalendarPlus size={14} aria-hidden="true" />
                    <span>Simpan Alarm Kalender (.ics)</span>
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Quick Log Yoga Session Form */}
        {showLogForm && (
          <form className="py-log-form animate-scale-in" onSubmit={handleSaveSession}>
            <div className="py-log-form__head">
              <strong>Catat Sesi Yoga Hari Ini</strong>
              <span className="text-xs text-secondary tabular-nums">
                {completedPoses.length > 0
                  ? `${completedPoses.length} pose tercentang ikut terekam`
                  : 'Bisa langsung catat meski tanpa centang pose'}
              </span>
            </div>

            <div className="py-log-row">
              <div className="input-group" style={{ flex: 1 }}>
                <label htmlFor="py-log-duration">Durasi Latihan (menit)</label>
                <input
                  id="py-log-duration"
                  type="number"
                  min={1}
                  max={120}
                  className="input-field tabular-nums"
                  value={sessionDuration}
                  onChange={(e) => setSessionDuration(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="py-settings-block">
              <span className="py-settings-label-title">Bagaimana rasa tubuh Mama setelah latihan?</span>
              <div className="py-feeling-grid" role="group" aria-label="Perasaan setelah yoga">
                {YOGA_FEELINGS.map((f) => {
                  const active = sessionFeeling === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={active}
                      className={`py-feeling-chip ${active ? 'py-feeling-chip--active' : ''}`}
                      onClick={() => {
                        hapticTap();
                        setSessionFeeling(f.id);
                      }}
                    >
                      <span aria-hidden="true">{f.emoji}</span>
                      <span>{f.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="py-log-note">Catatan singkat (opsional)</label>
              <input
                id="py-log-note"
                type="text"
                className="input-field"
                placeholder="Misal: Pinggang terasa lebih enteng setelah Cat-Cow & Gym Ball"
                value={sessionNote}
                onChange={(e) => setSessionNote(e.target.value)}
              />
            </div>

            <div className="py-log-actions">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setShowLogForm(false)}
              >
                Batal
              </button>
              <button type="submit" className="btn btn-primary btn-sm">
                <Check size={15} aria-hidden="true" />
                <span>Simpan Aktivitas</span>
              </button>
            </div>
          </form>
        )}
      </section>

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
              {running ? (
                <Pause size={16} aria-hidden="true" />
              ) : (
                <Play size={16} aria-hidden="true" />
              )}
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
                      {suitableNow
                        ? `Cocok TM ${trimester}`
                        : `Fokus TM ${pose.trimesters.join(', ')}`}
                    </span>
                  </div>
                  <h2 className="py-card__title">{pose.name}</h2>
                  <span className="py-card__equip">Alat: {pose.equipment}</span>
                </div>

                <button
                  type="button"
                  className={`py-done-btn ${isDone ? 'py-done-btn--checked' : ''}`}
                  onClick={() => handleTogglePoseDone(pose.id)}
                  aria-pressed={isDone}
                  aria-label={
                    isDone ? `Batalkan selesai ${pose.name}` : `Tandai selesai ${pose.name}`
                  }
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
                  {isTiming && running ? (
                    <Pause size={15} aria-hidden="true" />
                  ) : (
                    <Play size={15} aria-hidden="true" />
                  )}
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

      {/* Yoga Activity History */}
      <section className="py-history card" aria-label="Riwayat aktivitas yoga">
        <div className="py-history__head">
          <div>
            <h2>Riwayat Aktivitas Yoga</h2>
            <p className="text-xs text-secondary tabular-nums">
              Total {stats.totalSessions} sesi tercatat · {stats.totalMinutesAllTime} menit kumulatif
            </p>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={openLogSessionForm}>
            <ClipboardCheck size={14} aria-hidden="true" />
            <span>Catat Sesi</span>
          </button>
        </div>

        {recentSessions.length === 0 ? (
          <p className="py-history__empty">
            Belum ada sesi tersimpan. Setelah mencoba beberapa pose di atas, ketuk{' '}
            <strong>Simpan Sesi</strong> agar progres yoga Mama tercatat rapi di sini.
          </p>
        ) : (
          <div className="py-history__list">
            {recentSessions.map((sess) => {
              const feelingMeta =
                YOGA_FEELINGS.find((f) => f.id === sess.feeling) || YOGA_FEELINGS[0];
              return (
                <div key={sess.id} className="py-history__item">
                  <div className="py-history__item-main">
                    <div className="py-history__item-top">
                      <strong>{formatDateID(sess.date)}</strong>
                      <span className="py-history__pill tabular-nums">
                        <Clock size={12} aria-hidden="true" />
                        {sess.durationMin} mnt
                      </span>
                      <span className="py-history__pill py-history__pill--feel">
                        {feelingMeta.emoji} {feelingMeta.label}
                      </span>
                    </div>
                    {Array.isArray(sess.poseNames) && sess.poseNames.length > 0 && (
                      <p className="py-history__poses">
                        {sess.poseNames.length} pose: {sess.poseNames.slice(0, 3).join(', ')}
                        {sess.poseNames.length > 3 ? ` +${sess.poseNames.length - 3} lainnya` : ''}
                      </p>
                    )}
                    {sess.note && <p className="py-history__note">&ldquo;{sess.note}&rdquo;</p>}
                  </div>
                  <button
                    type="button"
                    className="py-history__del"
                    onClick={() => handleDeleteSession(sess.id)}
                    aria-label={`Hapus catatan yoga ${formatDateID(sess.date)}`}
                    title="Hapus catatan sesi"
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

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
