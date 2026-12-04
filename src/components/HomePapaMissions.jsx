import { HeartHandshake, Check, MessageCircle } from 'lucide-react';
import { PAPA_DAILY_MISSIONS, PAPA_ENCOURAGEMENT_MESSAGES } from '../data/papaMissionsData';
import { openWhatsAppMessage } from '../utils/whatsappShare';
import './HomePapaMissions.css';

function HomePapaMissions({
  trimesterNumber = 1,
  completedIds = [],
  onToggleMission,
  mamaName = 'Mama',
}) {
  const missions = PAPA_DAILY_MISSIONS[trimesterNumber] || PAPA_DAILY_MISSIONS[1];
  const doneCount = missions.filter((m) => completedIds.includes(m.id)).length;
  const pct = missions.length > 0 ? Math.round((doneCount / missions.length) * 100) : 0;

  const handleSendLoveWA = () => {
    const pick = PAPA_ENCOURAGEMENT_MESSAGES[new Date().getDate() % PAPA_ENCOURAGEMENT_MESSAGES.length];
    const msg = pick.replace(/Mama/g, mamaName || 'Mama');
    openWhatsAppMessage('', msg);
  };

  return (
    <section
      className="home-papa-card card animate-fade-in-up"
      aria-label="Misi harian Papa siaga"
    >
      <div className="home-papa-head">
        <div className="home-papa-title-wrap">
          <div className="home-papa-icon" aria-hidden="true">
            <HeartHandshake size={17} />
          </div>
          <div>
            <h3>Misi Hangat Papa Hari Ini</h3>
            <p className="home-papa-sub tabular-nums">
              Dukungan Trimester {trimesterNumber} · {doneCount}/{missions.length} tercapai
            </p>
          </div>
        </div>
        <span className="home-papa-pct tabular-nums">{pct}%</span>
      </div>

      <div
        className="home-papa-bar"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Progres misi Papa ${pct} persen`}
      >
        <div className="home-papa-bar-fill" style={{ width: `${pct}%` }} />
      </div>

      <div className="home-papa-list">
        {missions.map((m) => {
          const done = completedIds.includes(m.id);
          return (
            <button
              key={m.id}
              type="button"
              className={`home-papa-item ${done ? 'home-papa-item--done' : ''}`}
              onClick={() => onToggleMission(m.id)}
              aria-pressed={done}
            >
              <span className={`home-papa-box ${done ? 'home-papa-box--done' : ''}`} aria-hidden="true">
                {done && <Check size={13} strokeWidth={2.75} />}
              </span>
              <span className="home-papa-text">
                <strong>{m.title}</strong>
                <span>{m.subtitle}</span>
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        className="btn btn-secondary btn-full home-papa-wa-btn"
        onClick={handleSendLoveWA}
      >
        <MessageCircle size={15} aria-hidden="true" />
        <span>Kirim Pesan Semangat ke WA {mamaName || 'Mama'}</span>
      </button>
    </section>
  );
}

export default HomePapaMissions;
