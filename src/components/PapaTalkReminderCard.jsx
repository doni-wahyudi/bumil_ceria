import { useState, useEffect } from 'react';
import {
  AudioLines,
  Bell,
  BellOff,
  CalendarPlus,
  Check,
  Flame,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import {
  DEFAULT_PAPA_VOICE_BONDING,
  RECOMMENDED_HEARING_START_WEEK,
  getDailyVoicePrompt,
  getFetalHearingStage,
  getVoiceBondingStats,
  getWeeksUntilHearing,
  isVoiceReminderActiveForWeek,
} from '../data/papaVoiceBondingData';
import {
  PAPA_VOICE_EVENT,
  getPapaVoiceBonding,
  savePapaVoiceBonding,
  togglePapaVoiceDoneToday,
} from '../utils/storage';
import {
  getNotificationPermission,
  isNotificationSupported,
  requestNotificationPermission,
} from '../utils/supplementNotifications';
import { exportPapaTalkToCalendar } from '../utils/calendarExport';
import { hapticSuccess, hapticTap } from '../utils/haptics';
import './PapaTalkReminderCard.css';

function PapaTalkReminderCard({
  currentWeek = 1,
  todayStr = '',
  babyLabel = 'Si Kecil',
  onCelebration,
}) {
  const [voiceData, setVoiceData] = useState(DEFAULT_PAPA_VOICE_BONDING);
  const [promptOffset, setPromptOffset] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [notifPerm, setNotifPerm] = useState(() => getNotificationPermission());
  const [statusFeedback, setStatusFeedback] = useState('');

  useEffect(() => {
    let cancelled = false;
    const syncVoice = () => {
      getPapaVoiceBonding().then((saved) => {
        if (!cancelled) setVoiceData(saved || DEFAULT_PAPA_VOICE_BONDING);
      });
    };
    syncVoice();
    window.addEventListener(PAPA_VOICE_EVENT, syncVoice);
    return () => {
      cancelled = true;
      window.removeEventListener(PAPA_VOICE_EVENT, syncVoice);
    };
  }, []);

  const stage = getFetalHearingStage(currentWeek);
  const weeksLeft = getWeeksUntilHearing(currentWeek);
  const stats = getVoiceBondingStats(voiceData.logs, todayStr);
  const prompt = getDailyVoicePrompt(todayStr, promptOffset);
  const reminderActiveNow = isVoiceReminderActiveForWeek(voiceData, currentWeek);

  const showTempFeedback = (msg) => {
    setStatusFeedback(msg);
    window.setTimeout(() => setStatusFeedback(''), 3000);
  };

  const handleToggleDone = async () => {
    const wasDone = stats.doneToday;
    const updated = await togglePapaVoiceDoneToday(todayStr, prompt.id);
    setVoiceData(updated);
    if (!wasDone) {
      hapticSuccess();
      if (onCelebration) {
        onCelebration(`Hangat sekali Pa! Suara Papa hari ini menemani ${babyLabel}.`);
      }
    } else {
      hapticTap();
    }
  };

  const handleUpdateSettings = async (patch) => {
    hapticTap();
    const updated = await savePapaVoiceBonding(patch);
    setVoiceData(updated);
  };

  const handleEnableNotifications = async () => {
    hapticTap();
    const perm = await requestNotificationPermission();
    setNotifPerm(perm);
    if (perm === 'granted') {
      showTempFeedback('Notifikasi pengingat aktif di perangkat ini.');
    } else if (perm === 'denied') {
      showTempFeedback('Izin notifikasi diblokir browser. Pakai ekspor Kalender (.ics) saja.');
    }
  };

  const handleExportCalendar = () => {
    hapticTap();
    const ok = exportPapaTalkToCalendar({
      timeStr: voiceData.time || '20:00',
      babyLabel,
    });
    if (ok) {
      showTempFeedback('File pengingat kalender (.ics) diunduh. Buka file untuk simpan alarm.');
    }
  };

  return (
    <section
      className={`papa-voice-card card animate-fade-in-up ${
        stage.canHear ? 'papa-voice-card--active' : 'papa-voice-card--upcoming'
      }`}
      aria-label="Pengingat Papa berbicara dengan Si Kecil"
    >
      <div className="papa-voice-head">
        <div className="papa-voice-title-wrap">
          <div className="papa-voice-icon" aria-hidden="true">
            <AudioLines size={18} />
          </div>
          <div className="papa-voice-title-text">
            <div className="papa-voice-eyebrow-row">
              <span
                className={`papa-voice-badge ${
                  stage.canHear ? 'papa-voice-badge--hear' : 'papa-voice-badge--prep'
                }`}
              >
                {stage.canHear
                  ? stage.badge
                  : `Mulai Mg ${RECOMMENDED_HEARING_START_WEEK} (${weeksLeft} mg lagi)`}
              </span>
              {stats.streak > 0 && (
                <span className="papa-voice-streak tabular-nums" title="Hari berturut-turut menyapa Si Kecil">
                  <Flame size={12} aria-hidden="true" />
                  <span>{stats.streak} hr</span>
                </span>
              )}
            </div>
            <h3>Bicara dengan {babyLabel}</h3>
          </div>
        </div>

        <button
          type="button"
          className={`papa-voice-gear-btn ${showSettings ? 'papa-voice-gear-btn--open' : ''}`}
          onClick={() => {
            hapticTap();
            setShowSettings((prev) => !prev);
          }}
          aria-expanded={showSettings}
          aria-controls="papa-voice-settings-panel"
          aria-label="Atur pengingat harian bicara dengan Si Kecil"
        >
          <SlidersHorizontal size={16} aria-hidden="true" />
        </button>
      </div>

      <p className="papa-voice-summary">
        <strong>{stage.headline}.</strong> {stage.summary}
      </p>

      {/* Daily rotating conversation prompt */}
      <div className="papa-voice-prompt">
        <div className="papa-voice-prompt__top">
          <span className="papa-voice-prompt__cat">
            <Sparkles size={12} aria-hidden="true" />
            <span>Ide Sapaan · {prompt.category}</span>
          </span>
          <button
            type="button"
            className="papa-voice-shuffle-btn"
            onClick={() => {
              hapticTap();
              setPromptOffset((prev) => prev + 1);
            }}
          >
            <RefreshCw size={13} aria-hidden="true" />
            <span>Ide lain</span>
          </button>
        </div>
        <p className="papa-voice-prompt__script">&ldquo;{prompt.script}&rdquo;</p>
        <p className="papa-voice-prompt__tip">{stage.tip}</p>
      </div>

      {/* Primary check-in & reminder status row */}
      <div className="papa-voice-actions">
        <button
          type="button"
          className={`papa-voice-checkin-btn ${
            stats.doneToday ? 'papa-voice-checkin-btn--done' : ''
          }`}
          onClick={handleToggleDone}
          aria-pressed={stats.doneToday}
        >
          <span className="papa-voice-checkin-box" aria-hidden="true">
            {stats.doneToday && <Check size={14} strokeWidth={3} />}
          </span>
          <span>
            {stats.doneToday
              ? `Sudah menyapa ${babyLabel} hari ini`
              : `Tandai sudah ngobrol hari ini`}
          </span>
        </button>

        <button
          type="button"
          className="papa-voice-time-pill tabular-nums"
          onClick={() => {
            hapticTap();
            setShowSettings((prev) => !prev);
          }}
          aria-expanded={showSettings}
        >
          {voiceData.enabled ? (
            <Bell size={14} aria-hidden="true" />
          ) : (
            <BellOff size={14} aria-hidden="true" />
          )}
          <span>
            {!voiceData.enabled
              ? 'Pengingat mati'
              : reminderActiveNow
                ? `Ingatkan ${voiceData.time || '20:00'}`
                : `Siap di Mg 18 · ${voiceData.time || '20:00'}`}
          </span>
        </button>
      </div>

      {stats.last7Days > 0 && (
        <p className="papa-voice-stats tabular-nums">
          7 hari terakhir: <strong>{stats.last7Days} kali</strong> Papa menyapa {babyLabel}
        </p>
      )}

      {/* Inline collapsible reminder customization drawer */}
      {showSettings && (
        <div id="papa-voice-settings-panel" className="papa-voice-settings">
          <div className="papa-voice-settings__row">
            <label htmlFor="papa-voice-enabled" className="papa-voice-settings__label">
              <span>Pengingat harian</span>
              <small>Muncul di aplikasi &amp; notifikasi pada jam pilihan Papa</small>
            </label>
            <button
              id="papa-voice-enabled"
              type="button"
              role="switch"
              aria-checked={Boolean(voiceData.enabled)}
              className={`papa-voice-switch ${voiceData.enabled ? 'papa-voice-switch--on' : ''}`}
              onClick={() => handleUpdateSettings({ enabled: !voiceData.enabled })}
            >
              <span className="papa-voice-switch__thumb" />
            </button>
          </div>

          {voiceData.enabled && (
            <>
              <div className="papa-voice-settings__row">
                <label htmlFor="papa-voice-time" className="papa-voice-settings__label">
                  <span>Jam pengingat</span>
                  <small>Pilih waktu santai saat dekat dengan Mama</small>
                </label>
                <input
                  id="papa-voice-time"
                  type="time"
                  className="papa-voice-time-input tabular-nums"
                  value={voiceData.time || '20:00'}
                  onChange={(e) => handleUpdateSettings({ time: e.target.value || '20:00' })}
                />
              </div>

              {!stage.canHear && (
                <div className="papa-voice-settings__row">
                  <label htmlFor="papa-voice-early" className="papa-voice-settings__label">
                    <span>Ingatkan mulai sekarang</span>
                    <small>
                      Jika mati, pengingat otomatis mulai aktif di Minggu {RECOMMENDED_HEARING_START_WEEK}
                    </small>
                  </label>
                  <button
                    id="papa-voice-early"
                    type="button"
                    role="switch"
                    aria-checked={Boolean(voiceData.startEarly)}
                    className={`papa-voice-switch ${
                      voiceData.startEarly ? 'papa-voice-switch--on' : ''
                    }`}
                    onClick={() => handleUpdateSettings({ startEarly: !voiceData.startEarly })}
                  >
                    <span className="papa-voice-switch__thumb" />
                  </button>
                </div>
              )}

              <div className="papa-voice-settings__btns">
                {isNotificationSupported() && notifPerm !== 'granted' && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm papa-voice-util-btn"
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
                  className="btn btn-secondary btn-sm papa-voice-util-btn"
                  onClick={handleExportCalendar}
                >
                  <CalendarPlus size={14} aria-hidden="true" />
                  <span>Simpan Alarm Kalender (.ics)</span>
                </button>
              </div>
            </>
          )}

          {statusFeedback && (
            <p className="papa-voice-feedback" role="status" aria-live="polite">
              {statusFeedback}
            </p>
          )}

          <p className="papa-voice-disclaimer">
            Tahap pendengaran janin adalah panduan edukatif umum (ACOG/Buku KIA), bukan diagnosis medis.
          </p>
        </div>
      )}
    </section>
  );
}

export default PapaTalkReminderCard;
