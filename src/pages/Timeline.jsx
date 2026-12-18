import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getWeekData } from '../data/weeklyData';
import { getWeeklyHealthGuide } from '../data/weeklyHealthCareData';
import { hasUSGInWeek, getUSGForWeek } from '../data/usgSchedule';
import WeekSelector from '../components/WeekSelector';
import USGTimeline from '../components/USGTimeline';
import FetalWombVisualizer from '../components/FetalWombVisualizer';
import VisualGuideMedia from '../components/VisualGuideMedia';
import { ChevronDown, ChevronUp, Stethoscope, HeartPulse, Leaf, Pill, AlertTriangle } from 'lucide-react';
import './Timeline.css';

function Timeline() {
  const { profile, pregnancyData, role } = useApp();
  const currentWeek = pregnancyData?.currentWeek || 1;
  const currentDay = pregnancyData?.currentDay || 0;
  const [selectedWeek, setSelectedWeek] = useState(currentWeek);
  const [tab, setTab] = useState('week'); // 'week' | 'usg'
  const [expandedWeeks, setExpandedWeeks] = useState(new Set([`mama-${currentWeek}`]));
  const [selectedComplaintIdx, setSelectedComplaintIdx] = useState(0);

  const weekData = getWeekData(selectedWeek);
  const healthGuide = getWeeklyHealthGuide(selectedWeek);
  const hasUSG = hasUSGInWeek(selectedWeek);
  const usgData = getUSGForWeek(selectedWeek);

  const toggleExpand = (key) => {
    setExpandedWeeks((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  return (
    <div className="page-content timeline-page" id="timeline-page">
      <header className="timeline-header animate-fade-in-up">
        <h1>Timeline Kehamilan</h1>
        <p className="timeline-exact-sub tabular-nums">
          Anak ke-{profile?.childNumber || 1} · Saat ini: Minggu {currentWeek}, Hari ke-{currentDay} ({pregnancyData?.exactProgress ?? pregnancyData?.progress ?? 0}%)
        </p>
      </header>

      {/* Tab toggle */}
      <div className="timeline-tabs animate-fade-in-up" role="tablist" aria-label="Tampilan timeline" style={{ animationDelay: '40ms' }}>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'week'}
          className={`timeline-tab ${tab === 'week' ? 'timeline-tab--active' : ''}`}
          onClick={() => setTab('week')}
        >
          Mingguan
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'usg'}
          className={`timeline-tab ${tab === 'usg' ? 'timeline-tab--active' : ''}`}
          onClick={() => setTab('usg')}
        >
          <Stethoscope size={16} aria-hidden="true" />
          <span>Jadwal USG</span>
        </button>
      </div>

      {tab === 'week' ? (
        <>
          {/* Week Selector */}
          <div className="animate-fade-in-up" style={{ animationDelay: '80ms' }}>
            <WeekSelector
              currentWeek={currentWeek}
              selectedWeek={selectedWeek}
              onSelectWeek={setSelectedWeek}
            />
          </div>

          {/* Week Detail */}
          {weekData && (
            <div className="timeline-week-detail animate-fade-in-up" style={{ animationDelay: '120ms' }}>
              <FetalWombVisualizer
                week={selectedWeek}
                currentWeek={currentWeek}
                currentDay={currentDay}
                weekData={weekData}
                onWeekChange={setSelectedWeek}
              />

              <section className="timeline-week-card card">
                <div className="timeline-week-card__header">
                  <div>
                    <span className="eyebrow tabular-nums">
                      Minggu {selectedWeek}{selectedWeek === currentWeek ? `, Hari ke-${currentDay}` : ''} · {weekData.trimester === 1 ? 'Trimester 1' : weekData.trimester === 2 ? 'Trimester 2' : 'Trimester 3'}
                    </span>
                    <h2>Ringkasan Perkembangan Bayi</h2>
                  </div>
                  <span className="timeline-week-card__size-emoji" aria-hidden="true">{weekData.babySizeEmoji}</span>
                </div>

                <div className="timeline-week-card__size">
                  <span className="text-sm text-secondary">Ukuran: </span>
                  <span className="text-sm" style={{ fontWeight: 600 }}>{weekData.babySize}</span>
                </div>

                <p className="timeline-week-card__dev">{weekData.babyDevelopment}</p>

                {hasUSG && usgData && (
                  <div className="timeline-week-card__usg">
                    <span className="badge badge-usg">Jadwal USG: {usgData.title}</span>
                    <p className="text-sm text-secondary" style={{ marginTop: 'var(--space-2)' }}>
                      {usgData.description}
                    </p>
                  </div>
                )}
              </section>

              {/* Mama section */}
              <button
                type="button"
                className="timeline-section-toggle card"
                onClick={() => toggleExpand(`mama-${selectedWeek}`)}
                aria-expanded={expandedWeeks.has(`mama-${selectedWeek}`)}
              >
                <div className="timeline-section-toggle__header">
                  <span>Kondisi &amp; Tips Mama</span>
                  {expandedWeeks.has(`mama-${selectedWeek}`) ? <ChevronUp size={18} aria-hidden="true" /> : <ChevronDown size={18} aria-hidden="true" />}
                </div>
              </button>
              {expandedWeeks.has(`mama-${selectedWeek}`) && (
                <div className="timeline-section-content card animate-fade-in-up">
                  <div className="timeline-info-block">
                    <h3>Gejala &amp; Perubahan</h3>
                    <p>{weekData.mamaSymptoms}</p>
                  </div>
                  <div className="timeline-info-block">
                    <h3>Tips Minggu Ini</h3>
                    <p>{weekData.mamaTips}</p>
                  </div>

                  {healthGuide && (
                    <div className="timeline-care-guide">
                      <div className="timeline-care-head">
                        <span className="eyebrow">Maksimalkan Kesehatan Minggu {selectedWeek}</span>
                        <h3>{healthGuide.focusTitle}</h3>
                        <p>{healthGuide.maximizeHealthSummary}</p>
                      </div>

                      <div className="timeline-boosters">
                        <strong>Kebiasaan Harian Prioritas:</strong>
                        <ul>
                          {healthGuide.dailyBoosters.map((b, idx) => (
                            <li key={idx}>{b}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="timeline-remedies">
                        <span className="eyebrow">Jika Ada Keluhan, Terapkan Urutan Berikut:</span>
                        <div className="timeline-complaint-pills" role="group" aria-label="Pilih keluhan minggu ini">
                          {healthGuide.complaints.map((c, idx) => (
                            <button
                              key={c.id}
                              type="button"
                              aria-pressed={selectedComplaintIdx === idx}
                              className={`timeline-complaint-pill ${selectedComplaintIdx === idx ? 'timeline-complaint-pill--active' : ''}`}
                              onClick={() => setSelectedComplaintIdx(idx)}
                            >
                              {c.label}
                            </button>
                          ))}
                        </div>

                        {(() => {
                          const complaint =
                            healthGuide.complaints[selectedComplaintIdx] || healthGuide.complaints[0];
                          return (
                            <div className="timeline-tier-stack">
                              {complaint.visualGuide && (
                                <div className="timeline-visual-tip">
                                  <VisualGuideMedia
                                    gifSrc={complaint.visualGuide.gif}
                                    stillSrc={complaint.visualGuide.image}
                                    alt={complaint.visualGuide.alt}
                                    stillWidth={complaint.visualGuide.image?.includes('hero-') ? 512 : 800}
                                    stillHeight={complaint.visualGuide.image?.includes('hero-') ? 512 : 600}
                                    className="timeline-visual-tip__img"
                                  />
                                  <div className="timeline-visual-tip__body">
                                    <strong>{complaint.visualGuide.title}</strong>
                                    <p>{complaint.visualGuide.cue}</p>
                                  </div>
                                </div>
                              )}
                              <div className="timeline-tier-card timeline-tier-card--activity">
                                <div className="timeline-tier-title">
                                  <HeartPulse size={15} aria-hidden="true" />
                                  <span>1. Aktivitas &amp; Kebiasaan (Utama)</span>
                                </div>
                                <ul>
                                  {complaint.activityFirst.map((step, i) => (
                                    <li key={i}>{step}</li>
                                  ))}
                                </ul>
                              </div>

                              <div className="timeline-tier-card timeline-tier-card--herbal">
                                <div className="timeline-tier-title">
                                  <Leaf size={15} aria-hidden="true" />
                                  <span>2. Obat Herbal &amp; Alami Aman Bumil</span>
                                </div>
                                <ul>
                                  {complaint.herbalNatural.map((herb, i) => (
                                    <li key={i}>{herb}</li>
                                  ))}
                                </ul>
                              </div>

                              <div className="timeline-tier-card timeline-tier-card--med">
                                <div className="timeline-tier-title">
                                  <Pill size={15} aria-hidden="true" />
                                  <span>3. Suplemen / Obat Aman</span>
                                </div>
                                <p>{complaint.supplementOrMed}</p>
                              </div>

                              <div className="timeline-tier-card timeline-tier-card--warn">
                                <div className="timeline-tier-title">
                                  <AlertTriangle size={15} aria-hidden="true" />
                                  <span>Kapan Sebaiknya Periksa ke Dokter</span>
                                </div>
                                <p>{complaint.whenToSeeDoctor}</p>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Checklist preview */}
              <button
                type="button"
                className="timeline-section-toggle card"
                onClick={() => toggleExpand(`checklist-${selectedWeek}`)}
                aria-expanded={expandedWeeks.has(`checklist-${selectedWeek}`)}
              >
                <div className="timeline-section-toggle__header">
                  <span>{role === 'mama' ? 'Checklist Mama' : 'Checklist Papa'}</span>
                  {expandedWeeks.has(`checklist-${selectedWeek}`) ? <ChevronUp size={18} aria-hidden="true" /> : <ChevronDown size={18} aria-hidden="true" />}
                </div>
              </button>
              {expandedWeeks.has(`checklist-${selectedWeek}`) && (
                <div className="timeline-section-content card animate-fade-in-up">
                  <ul className="timeline-checklist-preview">
                    {(role === 'mama' ? weekData.mamaChecklist : weekData.papaChecklist).map((item) => (
                      <li key={item.id}>
                        <span className={`timeline-priority timeline-priority--${item.priority}`} aria-hidden="true" />
                        <span>{item.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        /* USG Tab */
        <div className="animate-fade-in-up" style={{ animationDelay: '80ms' }}>
          <USGTimeline currentWeek={currentWeek} />
        </div>
      )}
    </div>
  );
}

export default Timeline;
