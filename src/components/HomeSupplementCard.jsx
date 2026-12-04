import { Pill, Check, Bell, ArrowRight, Clock } from 'lucide-react';
import './HomeSupplementCard.css';

function HomeSupplementCard({
  trimesterNumber = 1,
  activeReminders = [],
  takenIds = [],
  onToggle,
  onOpen,
  loaded,
}) {
  const total = activeReminders.length;
  const done = activeReminders.filter((r) => takenIds.includes(r.id)).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const pending = activeReminders.filter((r) => !takenIds.includes(r.id));
  const visible = pending.slice(0, 3);
  const allDone = total > 0 && pending.length === 0;

  return (
    <section
      className="home-supp-card card animate-fade-in-up"
      style={{ animationDelay: '70ms' }}
      aria-label="Pengingat suplemen dan vitamin hari ini"
    >
      <div className="home-supp-header">
        <div className="home-supp-title-group">
          <div className="home-supp-icon" aria-hidden="true">
            <Pill size={16} />
          </div>
          <div>
            <h3>Suplemen Trimester {trimesterNumber}</h3>
            <p className="home-supp-sub tabular-nums">
              {loaded ? `${done}/${total} diminum hari ini` : 'Memuat jadwal...'}
            </p>
          </div>
        </div>
        <button type="button" className="home-supp-open-btn" onClick={onOpen}>
          <span>Atur</span>
          <ArrowRight size={14} aria-hidden="true" />
        </button>
      </div>

      <div
        className="home-supp-bar"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Progres suplemen hari ini ${pct} persen`}
      >
        <div className="home-supp-bar-fill" style={{ width: `${pct}%` }} />
      </div>

      {loaded && total === 0 && (
        <button type="button" className="home-supp-empty-btn" onClick={onOpen}>
          <Bell size={15} aria-hidden="true" />
          <span>Yuk atur pengingat suplemen sesuai kebutuhan Mama</span>
        </button>
      )}

      {allDone && (
        <p className="home-supp-done">
          <Check size={15} aria-hidden="true" />
          <span>Hebat sekali Ma! Semua suplemen hari ini sudah diminum. Alhamdulillah.</span>
        </p>
      )}

      {visible.length > 0 && (
        <ul className="home-supp-list">
          {visible.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className="home-supp-item"
                onClick={() => onToggle(item.id)}
                aria-pressed={false}
                aria-label={`Tandai sudah diminum: ${item.name}`}
              >
                <span className="home-supp-box" aria-hidden="true" />
                <span className="home-supp-item-text">
                  <strong>{item.name}</strong>
                  <span>{item.dose}</span>
                </span>
                <span className="home-supp-time tabular-nums">
                  <Clock size={12} aria-hidden="true" />
                  {item.time}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {pending.length > visible.length && (
        <button type="button" className="home-supp-more" onClick={onOpen}>
          +{pending.length - visible.length} jadwal lainnya
        </button>
      )}
    </section>
  );
}

export default HomeSupplementCard;
