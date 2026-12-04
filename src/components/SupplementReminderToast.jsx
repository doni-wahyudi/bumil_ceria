import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Pill, X, Check, BellRing } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useSupplements } from '../hooks/useSupplements';
import { timeToMinutes } from '../data/supplementData';
import {
  hasBeenNotified,
  markNotified,
  showSupplementNotification,
} from '../utils/supplementNotifications';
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
  const { pregnancyData } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const trimester = pregnancyData?.trimester?.number || 1;
  const { loaded, todayStr, activeReminders, takenIds, toggleTaken } = useSupplements(trimester);

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [snoozed, setSnoozed] = useState({});
  const [dismissed, setDismissed] = useState({ day: todayStr, ids: [] });
  const notifyingRef = useRef(false);

  useEffect(() => {
    const interval = setInterval(() => setNowMs(Date.now()), CHECK_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);

  // Fire a system notification once per supplement per day, right when its time arrives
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

  if (!loaded || location.pathname === '/supplements') return null;

  const current = minutesFromMs(nowMs);
  const dismissedIds = dismissed.day === todayStr ? dismissed.ids : [];
  const overdue = activeReminders.filter((r) => {
    if (takenIds.includes(r.id) || dismissedIds.includes(r.id)) return false;
    if ((snoozed[r.id] || 0) > nowMs) return false;
    const target = timeToMinutes(r.time);
    return target !== null && current >= target && current - target <= TOAST_WINDOW_MIN;
  });

  if (overdue.length === 0) return null;

  const top = overdue[0];
  const extra = overdue.length - 1;

  const handleTaken = () => {
    toggleTaken(top.id);
  };

  const handleSnooze = () => {
    setSnoozed((prev) => ({ ...prev, [top.id]: Date.now() + SNOOZE_MS }));
  };

  const handleDismiss = () => {
    setDismissed({ day: todayStr, ids: [...dismissedIds, top.id] });
  };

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
          <button type="button" className="supp-toast__btn supp-toast__btn--primary" onClick={handleTaken}>
            <Check size={15} aria-hidden="true" />
            <span>Sudah diminum</span>
          </button>
          <button type="button" className="supp-toast__btn" onClick={handleSnooze}>
            <span>Nanti 30 menit lagi</span>
          </button>
          {extra > 0 && (
            <button type="button" className="supp-toast__btn" onClick={() => navigate('/supplements')}>
              <Pill size={14} aria-hidden="true" />
              <span>+{extra} lainnya</span>
            </button>
          )}
        </div>
      </div>
      <button
        type="button"
        className="supp-toast__close"
        onClick={handleDismiss}
        aria-label={`Tutup pengingat ${top.name} untuk hari ini`}
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

export default SupplementReminderToast;
