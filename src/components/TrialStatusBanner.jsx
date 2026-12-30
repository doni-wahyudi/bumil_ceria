import { useNavigate } from 'react-router-dom';
import { Clock, Crown, ChevronRight, Lock } from 'lucide-react';
import { TRIAL_BANNER_THRESHOLD_DAYS } from '../data/subscriptionPlans';
import './TrialStatusBanner.css';

/**
 * Calm home banner shown only during the last 7 days of the 30-day free trial
 * or when the trial has expired. Hidden for active/lifetime subscribers and days 1-23.
 */
function TrialStatusBanner({ entitlement }) {
  const navigate = useNavigate();
  if (!entitlement) return null;

  const state = entitlement.access_state;
  const daysLeft = entitlement.days_left;

  const isExpired = state === 'expired';
  const isExpiringSoon =
    state === 'trialing' &&
    typeof daysLeft === 'number' &&
    daysLeft <= TRIAL_BANNER_THRESHOLD_DAYS;

  if (!isExpired && !isExpiringSoon) return null;

  return (
    <button
      type="button"
      className={`tsb-banner card ${isExpired ? 'tsb-banner--expired' : 'tsb-banner--warn'}`}
      onClick={() => navigate('/billing')}
    >
      <span className="tsb-banner__icon" aria-hidden="true">
        {isExpired ? <Lock size={18} /> : <Clock size={18} />}
      </span>
      <span className="tsb-banner__body">
        <strong>
          {isExpired
            ? 'Masa uji coba 30 hari berakhir'
            : `Masa uji coba gratis tersisa ${daysLeft} hari`}
        </strong>
        <span>
          {isExpired
            ? 'Data tetap aman. Aktifkan Paket 1 Kehamilan (Rp 59rb) atau Seumur Hidup (Rp 99rb).'
            : 'Lanjut tanpa gangguan: Rp 59rb (1 Kehamilan) atau Rp 99rb (Seumur Hidup).'}
        </span>
      </span>
      <span className="tsb-banner__cta">
        <Crown size={14} aria-hidden="true" />
        <ChevronRight size={15} aria-hidden="true" />
      </span>
    </button>
  );
}

export default TrialStatusBanner;
