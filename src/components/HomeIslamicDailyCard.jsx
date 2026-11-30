import { useState } from 'react';
import { Check, Moon, BookOpen, Headphones, ChevronDown, ChevronUp, ArrowRight } from 'lucide-react';
import { ISLAMIC_DAILY_TARGETS, TRIMESTER_ISLAMIC_GUIDANCE } from '../data/islamicGuideData';
import './HomeIslamicDailyCard.css';

function HomeIslamicDailyCard({
  trimesterNumber = 1,
  completedTaskIds = [],
  onToggleTask,
  onOpenCompanion,
  role = 'mama',
}) {
  const [expanded, setExpanded] = useState(false);
  const tasks = ISLAMIC_DAILY_TARGETS[trimesterNumber] || ISLAMIC_DAILY_TARGETS[1];
  const guidance = TRIMESTER_ISLAMIC_GUIDANCE[trimesterNumber] || TRIMESTER_ISLAMIC_GUIDANCE[1];
  const doneCount = tasks.filter((t) => completedTaskIds.includes(t.id)).length;
  const pct = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;
  const visibleTasks = expanded ? tasks : tasks.slice(0, 3);

  return (
    <section
      className="home-islamic-card card animate-fade-in-up"
      aria-label="Target ibadah harian kehamilan"
    >
      <div className="home-islamic-header">
        <div className="home-islamic-title-group">
          <div className="home-islamic-icon" aria-hidden="true">
            <Moon size={16} />
          </div>
          <div>
            <h3>
              {role === 'papa'
                ? 'Amalan Harian Papa & Mama'
                : 'Target Islami Hari Ini'}
            </h3>
            <p className="home-islamic-sub">
              TM {trimesterNumber}: {guidance.shortLabel} · {doneCount}/{tasks.length}
            </p>
          </div>
        </div>
        <span className="home-islamic-pct">{pct}%</span>
      </div>

      <div
        className="home-islamic-bar"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Progres target Islami hari ini ${pct} persen`}
      >
        <div className="home-islamic-bar-fill" style={{ width: `${pct}%` }} />
      </div>

      <div className="home-islamic-list">
        {visibleTasks.map((task) => {
          const isDone = completedTaskIds.includes(task.id);
          return (
            <button
              key={task.id}
              type="button"
              className={`home-islamic-item ${isDone ? 'home-islamic-item--done' : ''}`}
              onClick={() => onToggleTask(task.id)}
              aria-pressed={isDone}
            >
              <span className={`home-islamic-box ${isDone ? 'home-islamic-box--done' : ''}`} aria-hidden="true">
                {isDone && <Check size={13} strokeWidth={2.75} />}
              </span>
              <span className="home-islamic-item-text">
                <strong>{task.title}</strong>
                <span>{task.subtitle}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="home-islamic-footer">
        {tasks.length > 3 && (
          <button
            type="button"
            className="home-islamic-expand-btn"
            onClick={() => setExpanded((prev) => !prev)}
          >
            {expanded ? (
              <>
                <ChevronUp size={15} aria-hidden="true" />
                <span>Ringkas</span>
              </>
            ) : (
              <>
                <ChevronDown size={15} aria-hidden="true" />
                <span>Lihat semua ({tasks.length})</span>
              </>
            )}
          </button>
        )}

        <button
          type="button"
          className="home-islamic-link-btn"
          onClick={() => onOpenCompanion('/islamic-companion?tab=library')}
        >
          <Headphones size={14} aria-hidden="true" />
          <BookOpen size={14} aria-hidden="true" />
          <span>Buku, Podcast &amp; Murottal</span>
          <ArrowRight size={14} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

export default HomeIslamicDailyCard;
