import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarClock,
  ListChecks,
  ChevronRight,
  Luggage,
  Stethoscope,
  Apple,
  Calculator,
  Building2,
  Activity,
  Coins,
  Headphones,
  Lightbulb,
  Droplets,
  Pill,
  Plus,
  Check,
  Footprints,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  getCompletedItems,
  toggleChecklistItem,
  getDailyLog,
  updateDailyLog,
  getTTDStats,
  getIslamicDailyLogs,
  toggleIslamicDailyTask,
  getIslamicLibraryDone,
  getJournalEntries,
  saveJournalEntry,
} from '../utils/storage';
import { formatDateID, formatLocalYMD } from '../utils/pregnancyCalc';
import { getWeekData, getWeekChecklist } from '../data/weeklyData';
import { getWeeklyHealthGuide } from '../data/weeklyHealthCareData';
import { getNextUSG } from '../data/usgSchedule';
import ProgressRing from '../components/ProgressRing';
import RoleToggle from '../components/RoleToggle';
import ChecklistItem from '../components/ChecklistItem';
import FetalWombVisualizer from '../components/FetalWombVisualizer';
import HomeDuaCard from '../components/HomeDuaCard';
import HomeIslamicDailyCard from '../components/HomeIslamicDailyCard';
import HomeQuickJournal from '../components/HomeQuickJournal';
import './Home.css';
import './HomeBento.css';

function Home() {
  const { profile, pregnancies, role, pregnancyData, openAudioModal } = useApp();
  const navigate = useNavigate();
  const [completedItems, setCompletedItems] = useState([]);
  const todayStr = formatLocalYMD(new Date());
  const [dailyWater, setDailyWater] = useState(0);
  const [tookVitamin, setTookVitamin] = useState(false);
  const [ttdStats, setTtdStats] = useState({ count: 0, target: 90, pct: 0 });
  const [complaintSelection, setComplaintSelection] = useState({
    week: pregnancyData?.currentWeek,
    idx: 0,
  });

  const [islamicDailyLogs, setIslamicDailyLogs] = useState({});
  const [islamicLibraryDone, setIslamicLibraryDone] = useState([]);
  const [journals, setJournals] = useState([]);

  const weekData = pregnancyData ? getWeekData(pregnancyData.currentWeek) : null;
  const healthGuide = pregnancyData ? getWeeklyHealthGuide(pregnancyData.currentWeek) : null;
  const nextUSG = pregnancyData ? getNextUSG(pregnancyData.currentWeek) : null;
  const selectedComplaintIdx =
    complaintSelection.week === pregnancyData?.currentWeek ? complaintSelection.idx : 0;

  useEffect(() => {
    async function load() {
      const [items, log, stats, iLogs, iLib, jList] = await Promise.all([
        getCompletedItems(),
        getDailyLog(todayStr),
        getTTDStats(),
        getIslamicDailyLogs(),
        getIslamicLibraryDone(),
        getJournalEntries(),
      ]);
      setCompletedItems(items);
      if (log) {
        setDailyWater(log.water || 0);
        setTookVitamin(Boolean(log.vitamin));
      } else {
        setDailyWater(0);
        setTookVitamin(false);
      }
      if (stats) setTtdStats(stats);
      setIslamicDailyLogs(iLogs || {});
      setIslamicLibraryDone(Array.isArray(iLib) ? iLib : []);
      setJournals(Array.isArray(jList) ? jList : []);
    }
    load();
  }, [todayStr, pregnancyData?.childNumber]);

  const handleToggle = async (id) => {
    const updated = await toggleChecklistItem(id);
    setCompletedItems(updated);
  };

  const handleWaterClick = async () => {
    const next = Math.min(12, dailyWater + 1);
    setDailyWater(next);
    await updateDailyLog(todayStr, { water: next });
  };

  const handleVitaminClick = async () => {
    const next = !tookVitamin;
    setTookVitamin(next);
    await updateDailyLog(todayStr, { vitamin: next });
    const stats = await getTTDStats();
    setTtdStats(stats);
  };

  const handleToggleIslamicTask = async (taskId) => {
    const updated = await toggleIslamicDailyTask(todayStr, taskId);
    setIslamicDailyLogs(updated);
  };

  const handleSaveJournalFromHome = async (entryData) => {
    await saveJournalEntry(entryData);
    const updatedJournals = await getJournalEntries();
    setJournals(updatedJournals);
  };

  if (!pregnancyData) return null;

  const weekChecklist = getWeekChecklist(pregnancyData.currentWeek);
  const incompleteThisWeek = weekChecklist.filter((c) => !completedItems.includes(c.id));
  const displayName =
    role === 'mama' ? profile.name || 'Mama' : profile.partnerName || 'Papa';

  const currentTrimesterNumber = pregnancyData.trimester?.number || 1;
  const todayIslamicIds = Array.isArray(islamicDailyLogs[todayStr])
    ? islamicDailyLogs[todayStr]
    : [];
  const totalDailyAmalan = Object.values(islamicDailyLogs).reduce(
    (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
    0,
  );
  const totalAmalan = totalDailyAmalan + islamicLibraryDone.length;

  return (
    <div className="page-content home-page" id="home-page">
      {/* Header */}
      <header className="home-header animate-fade-in-up">
        <div className="home-header__greeting">
          <button
            type="button"
            className="home-child-pill"
            onClick={() => navigate('/profile')}
          >
            <span>
              Anak ke-{profile.childNumber || 1}
              {profile.babyNickname ? ` · ${profile.babyNickname}` : ''}
              {pregnancies?.length > 1 ? ` (${pregnancies.length} data)` : ''}
            </span>
            <ChevronRight size={13} aria-hidden="true" />
          </button>
          <h1 className="home-header__title">Hai, {displayName}</h1>
          <p className="home-header__subtitle text-secondary tabular-nums">
            {pregnancyData.trimester.label} · Minggu {pregnancyData.currentWeek}, Hari ke-
            {pregnancyData.currentDay} · {pregnancyData.daysRemaining} hari menuju HPL
          </p>
        </div>
        <RoleToggle />
      </header>

      {/* Progress Hero Card */}
      <section
        className="home-progress card animate-fade-in-up"
        style={{ animationDelay: '40ms' }}
        aria-label="Ringkasan kehamilan"
      >
        <div className="home-progress__top">
          <ProgressRing
            progress={pregnancyData.progress}
            week={pregnancyData.currentWeek}
            day={pregnancyData.currentDay}
          />
          <div className="home-progress__info">
            <div className="home-progress__stat">
              <span className="home-progress__stat-label">Progres Tepat</span>
              <span className="home-progress__stat-value tabular-nums">
                Hari ke-{pregnancyData.totalDaysElapsed} dari 280 ({pregnancyData.exactProgress}%)
              </span>
              <div
                className="home-progress__day-track"
                role="progressbar"
                aria-valuenow={pregnancyData.exactProgress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Persentase hari kehamilan"
              >
                <div
                  className="home-progress__day-fill"
                  style={{ width: `${Math.max(2, pregnancyData.exactProgress)}%` }}
                />
              </div>
            </div>
            <div className="home-progress__stat">
              <span className="home-progress__stat-label">HPL</span>
              <span className="home-progress__stat-value tabular-nums">
                {formatDateID(pregnancyData.dueDate)}
              </span>
            </div>
            <div className="home-progress__stat">
              <span className="home-progress__stat-label">Ukuran Janin</span>
              <span className="home-progress__stat-value">
                {weekData?.babySizeEmoji} {weekData?.babySize}
              </span>
            </div>
          </div>
        </div>
        {weekData && <p className="home-progress__dev">{weekData.babyDevelopment}</p>}
      </section>

      {/* Inline Daily Mama Check-In Strip */}
      <section
        className="home-daily-bar card animate-fade-in-up"
        style={{ animationDelay: '60ms' }}
        aria-label="Catatan harian Mama"
      >
        <div className="home-daily-item">
          <Droplets size={18} color="var(--color-secondary-dark)" aria-hidden="true" />
          <div className="home-daily-info">
            <span className="home-daily-label">Air Minum</span>
            <strong className="home-daily-val tabular-nums">{dailyWater}/8 Gelas</strong>
          </div>
          <button
            type="button"
            className="home-daily-action-btn"
            onClick={handleWaterClick}
            disabled={dailyWater >= 12}
            aria-label={`Tambah asupan air minum, saat ini ${dailyWater} dari 8 gelas`}
          >
            <Plus size={14} aria-hidden="true" /> 1
          </button>
        </div>

        <button
          type="button"
          className={`home-daily-item home-daily-vitamin-btn ${
            tookVitamin ? 'home-daily-vitamin-btn--done' : ''
          }`}
          onClick={handleVitaminClick}
          aria-pressed={tookVitamin}
        >
          <Pill
            size={18}
            color={tookVitamin ? 'var(--color-secondary-dark)' : 'var(--color-primary-dark)'}
            aria-hidden="true"
          />
          <div className="home-daily-info">
            <span className="home-daily-label">TTD / Vitamin</span>
            <strong className="home-daily-val tabular-nums">{ttdStats.count}/90 Hari</strong>
          </div>
          <span
            className={`home-daily-check ${tookVitamin ? 'home-daily-check--done' : ''}`}
            aria-hidden="true"
          >
            {tookVitamin && <Check size={13} strokeWidth={2.75} />}
          </span>
        </button>

        {pregnancyData.currentWeek >= 24 && (
          <button
            type="button"
            className="home-daily-item home-daily-kick-btn"
            onClick={() => navigate('/labor-tools')}
          >
            <Footprints size={17} color="var(--color-accent-dark)" aria-hidden="true" />
            <span>Hitung Tendangan</span>
            <ChevronRight size={14} aria-hidden="true" />
          </button>
        )}
      </section>

      {/* Daily Pregnancy Dua Spotlight */}
      <HomeDuaCard
        currentWeek={pregnancyData.currentWeek}
        onOpenAll={(path) => navigate(path)}
      />

      {/* Interactive Womb & Baby Visualizer */}
      {weekData && (
        <FetalWombVisualizer
          week={pregnancyData.currentWeek}
          currentWeek={pregnancyData.currentWeek}
          currentDay={pregnancyData.currentDay}
          weekData={weekData}
        />
      )}

      {/* Spiritual Daily Targets & Quick Pregnancy Journal */}
      <section className="section animate-fade-in-up" style={{ animationDelay: '95ms' }}>
        <div className="section-header">
          <h2 className="section-title">
            <Sparkles size={19} color="var(--color-secondary-dark)" aria-hidden="true" />
            <span>Pendamping Islami &amp; Catatan</span>
          </h2>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => navigate('/islamic-companion')}
          >
            <span>Buka Semua</span>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="home-spiritual-bento">
          <HomeIslamicDailyCard
            trimesterNumber={currentTrimesterNumber}
            completedTaskIds={todayIslamicIds}
            onToggleTask={handleToggleIslamicTask}
            onOpenCompanion={(path) => navigate(path)}
            role={role}
          />
          <HomeQuickJournal
            pregnancyData={pregnancyData}
            journals={journals}
            totalAmalan={totalAmalan}
            onSaveEntry={handleSaveJournalFromHome}
            onOpenRecap={(path) => navigate(path)}
            role={role}
          />
        </div>
      </section>

      {/* Priority Pair: USG & Audio Relaxation + Faskes Quick Link */}
      <section className="section animate-fade-in-up" style={{ animationDelay: '120ms' }}>
        <div className="home-priority-pair">
          {nextUSG && (
            <button
              type="button"
              className="home-priority-card home-priority-card--usg card"
              onClick={() => navigate('/usg-tracker')}
            >
              <div className="home-priority-icon home-priority-icon--usg" aria-hidden="true">
                <CalendarClock size={20} />
              </div>
              <div className="home-priority-body">
                <span className="home-priority-eyebrow">
                  USG Minggu {nextUSG.recommendedWeeks}
                </span>
                <strong className="home-priority-title">{nextUSG.name}</strong>
                <span className="home-priority-sub">{nextUSG.purpose}</span>
              </div>
              <ChevronRight size={16} color="var(--color-text-tertiary)" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            className="home-priority-card home-priority-card--audio card"
            onClick={openAudioModal}
          >
            <div className="home-priority-icon home-priority-icon--audio" aria-hidden="true">
              <Headphones size={20} />
            </div>
            <div className="home-priority-body">
              <span className="home-priority-eyebrow">Relaksasi Harian</span>
              <strong className="home-priority-title">Audio &amp; Hipnobirthing</strong>
              <span className="home-priority-sub">
                Denyut rahim, ombak tenang &amp; napas 4-7-8
              </span>
            </div>
            <ChevronRight size={16} color="var(--color-text-tertiary)" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          className="home-hosp-banner card"
          onClick={() => navigate('/hospitals')}
        >
          <div className="home-hosp-banner__icon">
            <Building2 size={20} aria-hidden="true" />
          </div>
          <div className="home-hosp-banner__content">
            <h2>Faskes &amp; IGD Persalinan</h2>
            <p className="text-secondary text-xs">
              Rekomendasi RSIA terdekat, estimasi jarak, dan akses cepat telepon IGD 24 jam
            </p>
          </div>
          <ChevronRight size={18} color="var(--color-text-tertiary)" aria-hidden="true" />
        </button>
      </section>

      {/* Balanced 6-Card Toolkit Grid */}
      <section className="section animate-fade-in-up" style={{ animationDelay: '150ms' }}>
        <div className="section-header">
          <h2 className="section-title">Alat &amp; Persiapan</h2>
        </div>
        <div className="home-quick-actions">
          <button type="button" className="home-qa-card card" onClick={() => navigate('/hospital-bag')}>
            <div className="home-qa-icon-wrap home-qa-icon--pink">
              <Luggage size={20} aria-hidden="true" />
            </div>
            <div className="home-qa-info">
              <span className="home-qa-title">Tas Bersalin</span>
              <span className="home-qa-sub">Perlengkapan Ibu &amp; Bayi</span>
            </div>
          </button>

          <button type="button" className="home-qa-card card" onClick={() => navigate('/doctor-notes')}>
            <div className="home-qa-icon-wrap home-qa-icon--teal">
              <Stethoscope size={20} aria-hidden="true" />
            </div>
            <div className="home-qa-info">
              <span className="home-qa-title">Catatan &amp; USG</span>
              <span className="home-qa-sub">Kunjungan &amp; Analisa AI</span>
            </div>
          </button>

          <button type="button" className="home-qa-card card" onClick={() => navigate('/nutrition')}>
            <div className="home-qa-icon-wrap home-qa-icon--honey">
              <Apple size={20} aria-hidden="true" />
            </div>
            <div className="home-qa-info">
              <span className="home-qa-title">Nutrisi &amp; Mitos</span>
              <span className="home-qa-sub">Panduan Makan &amp; Obat</span>
            </div>
          </button>

          <button type="button" className="home-qa-card card" onClick={() => navigate('/calculator')}>
            <div className="home-qa-icon-wrap home-qa-icon--blue">
              <Calculator size={20} aria-hidden="true" />
            </div>
            <div className="home-qa-info">
              <span className="home-qa-title">Kalkulator HPL</span>
              <span className="home-qa-sub">Hitung Usia &amp; Tanggal Lahir</span>
            </div>
          </button>

          <button type="button" className="home-qa-card card" onClick={() => navigate('/labor-tools')}>
            <div className="home-qa-icon-wrap home-qa-icon--coral">
              <Activity size={20} aria-hidden="true" />
            </div>
            <div className="home-qa-info">
              <span className="home-qa-title">Alat Persalinan</span>
              <span className="home-qa-sub">Gerak Janin &amp; Kontraksi</span>
            </div>
          </button>

          <button type="button" className="home-qa-card card" onClick={() => navigate('/cost-simulator')}>
            <div className="home-qa-icon-wrap home-qa-icon--gold">
              <Coins size={20} aria-hidden="true" />
            </div>
            <div className="home-qa-info">
              <span className="home-qa-title">Simulasi Biaya</span>
              <span className="home-qa-sub">Estimasi Biaya &amp; BPJS</span>
            </div>
          </button>
        </div>
      </section>

      {/* This Week's Checklist */}
      <section className="section animate-fade-in-up" style={{ animationDelay: '180ms' }}>
        <div className="section-header">
          <h2 className="section-title">
            <ListChecks size={20} aria-hidden="true" />
            <span>Checklist Minggu {pregnancyData.currentWeek}</span>
          </h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('/checklist')}>
            <span>Semua</span>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>

        {incompleteThisWeek.length === 0 && weekChecklist.length > 0 ? (
          <div className="home-empty-state card">
            <p>Semua tugas untuk minggu ke-{pregnancyData.currentWeek} sudah selesai.</p>
          </div>
        ) : incompleteThisWeek.length === 0 ? (
          <div className="home-empty-state card">
            <p>Belum ada tugas khusus minggu ini. Buka semua daftar di menu Checklist.</p>
          </div>
        ) : (
          <div className="home-checklist stagger-children">
            {incompleteThisWeek.slice(0, 4).map((item) => (
              <ChecklistItem
                key={item.id}
                item={item}
                isCompleted={completedItems.includes(item.id)}
                onToggle={handleToggle}
              />
            ))}
            {incompleteThisWeek.length > 4 && (
              <button
                type="button"
                className="btn btn-secondary btn-full"
                onClick={() => navigate('/checklist')}
              >
                +{incompleteThisWeek.length - 4} tugas lainnya
              </button>
            )}
          </div>
        )}
      </section>

      {/* Tips & Natural Remedies */}
      {weekData && (
        <section className="section animate-fade-in-up" style={{ animationDelay: '210ms' }}>
          <div className="section-header">
            <h2 className="section-title">
              <Lightbulb size={20} color="var(--color-accent-dark)" aria-hidden="true" />
              <span>Tips &amp; Solusi Alami Minggu {pregnancyData.currentWeek}</span>
            </h2>
          </div>
          <div className="card home-tips-card">
            {healthGuide && (
              <div className="home-health-focus">
                <span className="eyebrow">Maksimalkan Kesehatan</span>
                <p className="home-health-title">{healthGuide.focusTitle}</p>
                <p className="text-xs text-secondary">{healthGuide.dailyBoosters[0]}</p>
              </div>
            )}

            <p>{role === 'mama' ? weekData.mamaTips : weekData.papaTips || weekData.mamaTips}</p>

            {healthGuide?.complaints?.length > 0 && (
              <div className="home-tips-symptoms">
                <span className="eyebrow">Kemungkinan Keluhan &amp; Urutan Penanganan</span>
                <div className="home-complaint-chips" role="group" aria-label="Pilih keluhan minggu ini">
                  {healthGuide.complaints.map((c, idx) => (
                    <button
                      key={c.id}
                      type="button"
                      aria-pressed={selectedComplaintIdx === idx}
                      className={`home-complaint-chip ${
                        selectedComplaintIdx === idx ? 'home-complaint-chip--active' : ''
                      }`}
                      onClick={() =>
                        setComplaintSelection({ week: pregnancyData.currentWeek, idx })
                      }
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
                {(() => {
                  const activeComplaint =
                    healthGuide.complaints[selectedComplaintIdx] || healthGuide.complaints[0];
                  return (
                    <div className="home-remedy-tiers">
                      <div>
                        <strong>1. Aktivitas &amp; Kebiasaan:</strong> {activeComplaint.activityFirst[0]}
                      </div>
                      <div>
                        <strong>2. Herbal &amp; Alami:</strong> {activeComplaint.herbalNatural[0]}
                      </div>
                      <div>
                        <strong>3. Suplemen / Obat Aman:</strong> {activeComplaint.supplementOrMed}
                      </div>
                    </div>
                  );
                })()}
                <button
                  type="button"
                  className="btn btn-ghost btn-sm home-tips-more-btn"
                  onClick={() => navigate('/timeline')}
                >
                  <span>Lihat Panduan Kesehatan Lengkap</span>
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

export default Home;
