import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  AudioLines,
  BellRing,
  CalendarClock,
  Check,
  Dumbbell,
  MessageCircle,
  Package,
  Pill,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useSupplements } from '../hooks/useSupplements';
import { timeToMinutes } from '../data/supplementData';
import {
  DEFAULT_PAPA_VOICE_BONDING,
  getDailyVoicePrompt,
  getVoiceBondingStats,
  isVoiceReminderActiveForWeek,
} from '../data/papaVoiceBondingData';
import { DEFAULT_YOGA_ACTIVITY, getYogaStats } from '../data/yogaActivityData';
import {
  CUSTOM_WEEKLY_TASKS_EVENT,
  PAPA_VOICE_EVENT,
  YOGA_ACTIVITY_EVENT,
  getCustomWeeklyTasks,
  getPapaVoiceBonding,
  getYogaActivity,
  toggleCustomWeeklyTask,
  togglePapaVoiceDoneToday,
} from '../utils/storage';
import {
  hasBeenNotified,
  markNotified,
  showSupplementNotification,
} from '../utils/supplementNotifications';
import { openWhatsAppMessage, buildSupplementRestockMessage } from '../utils/whatsappShare';
import { hapticSuccess } from '../utils/haptics';
import './SupplementReminderToast.css';

const CHECK_INTERVAL_MS = 30000;
const NOTIFY_WINDOW_MIN = 5;
const TOAST_WINDOW_MIN = 180;
const SNOOZE_MS = 30 * 60 * 1000;

function minutesFromMs(ms) {
  const now = new Date(ms);
  return now.getHours() * 60 + now.getMinutes();
}

function SupplementReminderToast() {
  const { profile, pregnancyData, setActiveHub } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const currentWeek = pregnancyData?.currentWeek || 1;
  const trimester = pregnancyData?.trimester?.number || 1;
  const babyLabel = profile?.babyNickname || 'Si Kecil';
  const {
    loaded,
    todayStr,
    activeReminders,
    lowStockReminders,
    takenIds,
    toggleTaken,
  } = useSupplements(trimester);

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [snoozed, setSnoozed] = useState({});
  const [dismissed, setDismissed] = useState({ day: todayStr, ids: [] });
  const [dismissedStockDay, setDismissedStockDay] = useState('');
  const [papaVoice, setPapaVoice] = useState(DEFAULT_PAPA_VOICE_BONDING);
  const [customTasks, setCustomTasks] = useState([]);
  const [yogaActivity, setYogaActivity] = useState(DEFAULT_YOGA_ACTIVITY);
  const notifyingRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    const syncExtras = () => {
      Promise.all([getPapaVoiceBonding(), getCustomWeeklyTasks(), getYogaActivity()]).then(
        ([voice, tasks, yoga]) => {
          if (cancelled) return;
          setPapaVoice(voice || DEFAULT_PAPA_VOICE_BONDING);
          setCustomTasks(Array.isArray(tasks) ? tasks : []);
          setYogaActivity(yoga || DEFAULT_YOGA_ACTIVITY);
        },
      );
    };
    syncExtras();
    window.addEventListener(PAPA_VOICE_EVENT, syncExtras);
    window.addEventListener(CUSTOM_WEEKLY_TASKS_EVENT, syncExtras);
    window.addEventListener(YOGA_ACTIVITY_EVENT, syncExtras);
    return () => {
      cancelled = true;
      window.removeEventListener(PAPA_VOICE_EVENT, syncExtras);
      window.removeEventListener(CUSTOM_WEEKLY_TASKS_EVENT, syncExtras);
      window.removeEventListener(YOGA_ACTIVITY_EVENT, syncExtras);
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => setNowMs(Date.now()), CHECK_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);

  // Fire a system notification once per supplement per day when dose time arrives
  useEffect(() => {
    if (!loaded || notifyingRef.current) return;
    const current = minutesFromMs(nowMs);
    const due = activeReminders.filter((r) => {
      if (takenIds.includes(r.id) || hasBeenNotified(todayStr, r.id)) return false;
      const target = timeToMinutes(r.time);
      return target !== null && current >= target && current - target <= NOTIFY_WINDOW_MIN;
    });
    if (due.length === 0) return;

    notifyingRef.current = true;
    Promise.all(
      due.map(async (r) => {
        markNotified(todayStr, r.id);
        await showSupplementNotification({
          id: r.id,
          title: `Saatnya minum ${r.name} ya Ma`,
          body: r.dose
            ? `${r.dose}. Terima kasih sudah merawat diri dan si Kecil hari ini.`
            : 'Ketuk untuk menandai sudah diminum ya Ma.',
        });
      }),
    ).finally(() => {
      notifyingRef.current = false;
    });
  }, [nowMs, loaded, activeReminders, takenIds, todayStr]);

  // Fire a daily low-stock system notification once per low/empty supplement
  useEffect(() => {
    if (!loaded || lowStockReminders.length === 0) return;
    const toNotify = lowStockReminders.filter(
      (r) => !hasBeenNotified(todayStr, `stock_${r.id}`),
    );
    if (toNotify.length === 0) return;

    Promise.all(
      toNotify.map(async (r) => {
        markNotified(todayStr, `stock_${r.id}`);
        const st = r.stock;
        const title =
          st.remaining <= 0
            ? `Stok ${r.name} sudah habis`
            : `Stok ${r.name} tinggal ${st.remaining} ${st.unit}`;
        const body =
          st.remaining <= 0
            ? 'Yuk segera beli ulang agar jadwal minum Mama tidak terputus.'
            : `Sudah mencapai batas pengingat (${st.remindAt} ${st.unit}). Estimasi cukup ${st.daysLeft} hari lagi.`;
        await showSupplementNotification({
          id: `stock-${r.id}`,
          title,
          body,
        });
      }),
    );
  }, [loaded, lowStockReminders, todayStr]);

  // Fire daily browser notifications for custom weekly reminders, Papa Talk-to-Baby & Prenatal Yoga
  useEffect(() => {
    if (!todayStr) return;
    const current = minutesFromMs(nowMs);

    const dueCustom = customTasks.filter((t) => {
      if (t.completed || !t.reminderEnabled || !t.time) return false;
      const matchesDay = t.date ? t.date === todayStr : Number(t.week) === Number(currentWeek);
      if (!matchesDay) return false;
      if (hasBeenNotified(todayStr, `custom_${t.id}`)) return false;
      const target = timeToMinutes(t.time);
      return target !== null && current >= target && current - target <= NOTIFY_WINDOW_MIN;
    });

    dueCustom.forEach((task) => {
      markNotified(todayStr, `custom_${task.id}`);
      showSupplementNotification({
        id: `custom-${task.id}`,
        title: `Pengingat: ${task.title}`,
        body: task.notes || `Jadwal Minggu ${task.week} pukul ${task.time}.`,
        route: 'checklist',
      });
    });

    const voiceStats = getVoiceBondingStats(papaVoice.logs, todayStr);
    const voiceActive = isVoiceReminderActiveForWeek(papaVoice, currentWeek);
    if (voiceActive && !voiceStats.doneToday && !hasBeenNotified(todayStr, 'papa_voice_talk')) {
      const target = timeToMinutes(papaVoice.time);
      if (target !== null && current >= target && current - target <= NOTIFY_WINDOW_MIN) {
        markNotified(todayStr, 'papa_voice_talk');
        const prompt = getDailyVoicePrompt(todayStr, 0);
        showSupplementNotification({
          id: 'papa-voice-talk',
          title: `Waktunya Papa menyapa ${babyLabel}`,
          body: `${prompt.title}: "${prompt.script}"`,
          route: '',
        });
      }
    }

    const yogaStats = getYogaStats(yogaActivity, todayStr);
    if (
      yogaStats.isScheduledToday &&
      !yogaStats.doneToday &&
      !hasBeenNotified(todayStr, 'prenatal_yoga_daily')
    ) {
      const yogaTarget = timeToMinutes(yogaActivity.reminderTime);
      if (yogaTarget !== null && current >= yogaTarget && current - yogaTarget <= NOTIFY_WINDOW_MIN) {
        markNotified(todayStr, 'prenatal_yoga_daily');
        showSupplementNotification({
          id: 'prenatal-yoga-daily',
          title: 'Waktunya Yoga Prenatal ya Ma',
          body: 'Luangkan 10-15 menit peregangan lembut agar punggung lega dan tubuh makin segar.',
          route: 'prenatal-yoga',
        });
      }
    }
  }, [nowMs, customTasks, papaVoice, yogaActivity, currentWeek, todayStr, babyLabel]);

  if (!loaded) return null;

  const current = minutesFromMs(nowMs);
  const dismissedIds = dismissed.day === todayStr ? dismissed.ids : [];
  const overdue =
    location.pathname === '/supplements'
      ? []
      : activeReminders.filter((r) => {
          if (takenIds.includes(r.id) || dismissedIds.includes(r.id)) return false;
          if ((snoozed[r.id] || 0) > nowMs) return false;
          const target = timeToMinutes(r.time);
          return target !== null && current >= target && current - target <= TOAST_WINDOW_MIN;
        });

  if (overdue.length > 0) {
    const top = overdue[0];
    const extra = overdue.length - 1;

    return (
      <div className="supp-toast" role="status" aria-live="polite">
        <div className="supp-toast__icon" aria-hidden="true">
          <BellRing size={18} />
        </div>
        <div className="supp-toast__body">
          <strong className="supp-toast__title">Saatnya minum {top.name} ya Ma</strong>
          <span className="supp-toast__sub">
            {top.dose ? `${top.dose} · ` : ''}jadwal {top.time}
          </span>
          <div className="supp-toast__actions">
            <button
              type="button"
              className="supp-toast__btn supp-toast__btn--primary"
              onClick={() => toggleTaken(top.id)}
            >
              <Check size={15} aria-hidden="true" />
              <span>Sudah diminum</span>
            </button>
            <button
              type="button"
              className="supp-toast__btn"
              onClick={() => setSnoozed((prev) => ({ ...prev, [top.id]: Date.now() + SNOOZE_MS }))}
            >
              <span>Nanti 30 menit lagi</span>
            </button>
            {extra > 0 && (
              <button
                type="button"
                className="supp-toast__btn"
                onClick={() => navigate('/supplements')}
              >
                <Pill size={14} aria-hidden="true" />
                <span>+{extra} lainnya</span>
              </button>
            )}
          </div>
        </div>
        <button
          type="button"
          className="supp-toast__close"
          onClick={() => setDismissed({ day: todayStr, ids: [...dismissedIds, top.id] })}
          aria-label={`Tutup pengingat ${top.name} untuk hari ini`}
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
    );
  }

  // 2. Check due Custom Weekly Reminders (USG, kontrol, yoga, etc.)
  const overdueCustom =
    location.pathname === '/checklist'
      ? []
      : customTasks.filter((t) => {
          if (t.completed || !t.reminderEnabled || !t.time) return false;
          const matchesDay = t.date ? t.date === todayStr : Number(t.week) === Number(currentWeek);
          if (!matchesDay) return false;
          const key = `custom_${t.id}`;
          if (dismissedIds.includes(key) || (snoozed[key] || 0) > nowMs) return false;
          const target = timeToMinutes(t.time);
          return target !== null && current >= target && current - target <= TOAST_WINDOW_MIN;
        });

  if (overdueCustom.length > 0) {
    const topTask = overdueCustom[0];
    const key = `custom_${topTask.id}`;
    return (
      <div className="supp-toast supp-toast--custom" role="status" aria-live="polite">
        <div className="supp-toast__icon supp-toast__icon--custom" aria-hidden="true">
          <CalendarClock size={18} />
        </div>
        <div className="supp-toast__body">
          <strong className="supp-toast__title">{topTask.title}</strong>
          <span className="supp-toast__sub tabular-nums">
            Jadwal Mg {topTask.week} · pukul {topTask.time}
            {topTask.notes ? ` · ${topTask.notes}` : ''}
          </span>
          <div className="supp-toast__actions">
            <button
              type="button"
              className="supp-toast__btn supp-toast__btn--primary"
              onClick={async () => {
                hapticSuccess();
                await toggleCustomWeeklyTask(topTask.id);
              }}
            >
              <Check size={15} aria-hidden="true" />
              <span>Tandai selesai</span>
            </button>
            <button
              type="button"
              className="supp-toast__btn"
              onClick={() => setSnoozed((prev) => ({ ...prev, [key]: Date.now() + SNOOZE_MS }))}
            >
              <span>Nanti 30 menit</span>
            </button>
            <button
              type="button"
              className="supp-toast__btn"
              onClick={() => navigate('/checklist')}
            >
              <span>Buka Checklist</span>
            </button>
          </div>
        </div>
        <button
          type="button"
          className="supp-toast__close"
          onClick={() => setDismissed({ day: todayStr, ids: [...dismissedIds, key] })}
          aria-label={`Tutup pengingat ${topTask.title} untuk hari ini`}
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
    );
  }

  // 3. Check Papa's daily "Talk to Baby" reminder when hearing milestone is reached
  const voiceStats = getVoiceBondingStats(papaVoice.logs, todayStr);
  const voiceActive = isVoiceReminderActiveForWeek(papaVoice, currentWeek);
  const voiceTargetMin = timeToMinutes(papaVoice.time);
  const showPapaVoiceToast =
    voiceActive &&
    !voiceStats.doneToday &&
    !dismissedIds.includes('papa_voice_talk') &&
    (snoozed.papa_voice_talk || 0) <= nowMs &&
    voiceTargetMin !== null &&
    current >= voiceTargetMin &&
    current - voiceTargetMin <= TOAST_WINDOW_MIN;

  if (showPapaVoiceToast) {
    const prompt = getDailyVoicePrompt(todayStr, 0);
    return (
      <div className="supp-toast supp-toast--papa" role="status" aria-live="polite">
        <div className="supp-toast__icon supp-toast__icon--papa" aria-hidden="true">
          <AudioLines size={18} />
        </div>
        <div className="supp-toast__body">
          <strong className="supp-toast__title">Waktunya Papa menyapa {babyLabel}</strong>
          <span className="supp-toast__sub">
            Mg {currentWeek} · {prompt.title} (jadwal {papaVoice.time})
          </span>
          <div className="supp-toast__actions">
            <button
              type="button"
              className="supp-toast__btn supp-toast__btn--papa"
              onClick={async () => {
                hapticSuccess();
                await togglePapaVoiceDoneToday(todayStr, prompt.id);
              }}
            >
              <Check size={15} aria-hidden="true" />
              <span>Sudah ngobrol</span>
            </button>
            <button
              type="button"
              className="supp-toast__btn"
              onClick={() =>
                setSnoozed((prev) => ({ ...prev, papa_voice_talk: Date.now() + SNOOZE_MS }))
              }
            >
              <span>Nanti 30 menit</span>
            </button>
            <button
              type="button"
              className="supp-toast__btn"
              onClick={() => {
                setActiveHub('papa');
                navigate('/');
              }}
            >
              <span>Lihat ide sapaan</span>
            </button>
          </div>
        </div>
        <button
          type="button"
          className="supp-toast__close"
          onClick={() =>
            setDismissed({ day: todayStr, ids: [...dismissedIds, 'papa_voice_talk'] })
          }
          aria-label="Tutup pengingat bicara dengan Si Kecil untuk hari ini"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
    );
  }

  // 3b. Check Prenatal Yoga scheduled reminder
  const yogaStats = getYogaStats(yogaActivity, todayStr);
  const yogaTargetMin = timeToMinutes(yogaActivity.reminderTime);
  const showYogaToast =
    location.pathname !== '/prenatal-yoga' &&
    yogaStats.isScheduledToday &&
    !yogaStats.doneToday &&
    !dismissedIds.includes('prenatal_yoga_daily') &&
    (snoozed.prenatal_yoga_daily || 0) <= nowMs &&
    yogaTargetMin !== null &&
    current >= yogaTargetMin &&
    current - yogaTargetMin <= TOAST_WINDOW_MIN;

  if (showYogaToast) {
    return (
      <div className="supp-toast supp-toast--custom" role="status" aria-live="polite">
        <div className="supp-toast__icon supp-toast__icon--custom" aria-hidden="true">
          <Dumbbell size={18} />
        </div>
        <div className="supp-toast__body">
          <strong className="supp-toast__title">Waktunya Yoga Prenatal ya Ma</strong>
          <span className="supp-toast__sub tabular-nums">
            Jadwal {yogaActivity.reminderTime || '07:30'} · Minggu ini {yogaStats.goalProgressCount}/{yogaStats.weeklyGoal} hari latihan
          </span>
          <div className="supp-toast__actions">
            <button
              type="button"
              className="supp-toast__btn supp-toast__btn--primary"
              onClick={() => navigate('/prenatal-yoga')}
            >
              <Dumbbell size={14} aria-hidden="true" />
              <span>Mulai Yoga</span>
            </button>
            <button
              type="button"
              className="supp-toast__btn"
              onClick={() =>
                setSnoozed((prev) => ({ ...prev, prenatal_yoga_daily: Date.now() + SNOOZE_MS }))
              }
            >
              <span>Nanti 30 menit</span>
            </button>
          </div>
        </div>
        <button
          type="button"
          className="supp-toast__close"
          onClick={() =>
            setDismissed({ day: todayStr, ids: [...dismissedIds, 'prenatal_yoga_daily'] })
          }
          aria-label="Tutup pengingat yoga untuk hari ini"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
    );
  }

  // 4. Show in-app low-stock reminder toast when no dose/schedule is currently overdue
  if (
    location.pathname === '/supplements' ||
    lowStockReminders.length === 0 ||
    dismissedStockDay === todayStr
  ) {
    return null;
  }

  const topLow = lowStockReminders[0];
  const st = topLow.stock;
  const extraLow = lowStockReminders.length - 1;

  return (
    <div className="supp-toast supp-toast--stock" role="status" aria-live="polite">
      <div className="supp-toast__icon supp-toast__icon--stock" aria-hidden="true">
        <Package size={18} />
      </div>
      <div className="supp-toast__body">
        <strong className="supp-toast__title">
          {st.remaining <= 0
            ? `Stok ${topLow.name} sudah habis`
            : `Stok ${topLow.name} tinggal ${st.remaining} ${st.unit}`}
        </strong>
        <span className="supp-toast__sub tabular-nums">
          {st.remaining <= 0
            ? 'Segera beli ulang agar jadwal minum tetap terjaga'
            : `Batas pengingat ${st.remindAt} ${st.unit} · cukup ~${st.daysLeft} hari`}
          {extraLow > 0 ? ` (+${extraLow} suplemen lain)` : ''}
        </span>
        <div className="supp-toast__actions">
          <button
            type="button"
            className="supp-toast__btn supp-toast__btn--primary"
            onClick={() => navigate('/supplements?tab=stok')}
          >
            <Package size={14} aria-hidden="true" />
            <span>Atur / Restok</span>
          </button>
          <button
            type="button"
            className="supp-toast__btn"
            onClick={() =>
              openWhatsAppMessage(
                profile?.papaWhatsapp || '',
                buildSupplementRestockMessage({ profile, items: lowStockReminders }),
              )
            }
          >
            <MessageCircle size={14} aria-hidden="true" />
            <span>Titip WA Papa</span>
          </button>
        </div>
      </div>
      <button
        type="button"
        className="supp-toast__close"
        onClick={() => setDismissedStockDay(todayStr)}
        aria-label="Tutup pengingat stok suplemen untuk hari ini"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

export default SupplementReminderToast;
