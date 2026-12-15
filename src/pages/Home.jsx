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
  HeartPulse,
  FileHeart,
  Baby,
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
  getPapaMissions,
  togglePapaMission,
  getPostpartumData,
} from '../utils/storage';
import { formatDateID, formatLocalYMD } from '../utils/pregnancyCalc';
import { getWeekData, getWeekChecklist } from '../data/weeklyData';
import { getWeeklyHealthGuide } from '../data/weeklyHealthCareData';
import { getNextUSG } from '../data/usgSchedule';
import { getTrimesterAudioGuide } from '../data/audioSounds';
import ProgressRing from '../components/ProgressRing';
import RoleToggle from '../components/RoleToggle';
import ChecklistItem from '../components/ChecklistItem';
import FetalWombVisualizer from '../components/FetalWombVisualizer';
import HomeDuaCard from '../components/HomeDuaCard';
import HomeIslamicDailyCard from '../components/HomeIslamicDailyCard';
import HomeQuickJournal from '../components/HomeQuickJournal';
import HomeSupplementCard from '../components/HomeSupplementCard';
import HomePapaMissions from '../components/HomePapaMissions';
import { useSupplements } from '../hooks/useSupplements';
import './Home.css';
import './HomeBento.css';

function Home() {
  const { profile, pregnancies, role, pregnancyData, openAudioModal } = useApp();
  const navigate = useNavigate();
  const [completedItems, setCompletedItems] = useState([]);
  const todayStr = formatLocalYMD(new Date());
  const [dailyWater, setDailyWater] = useState(0);
  const [ttdStats, setTtdStats] = useState({ count: 0, target: 90, pct: 0 });
  const [complaintSelection, setComplaintSelection] = useState({
    week: pregnancyData?.currentWeek,
    idx: 0,
  });

  const [islamicDailyLogs, setIslamicDailyLogs] = useState({});
  const [islamicLibraryDone, setIslamicLibraryDone] = useState([]);
  const [journals, setJournals] = useState([]);
  const [papaMissions, setPapaMissions] = useState({});
  const [postpartumData, setPostpartumData] = useState(null);

  const weekData = pregnancyData ? getWeekData(pregnancyData.currentWeek) : null;
  const healthGuide = pregnancyData ? getWeeklyHealthGuide(pregnancyData.currentWeek) : null;
  const nextUSG = pregnancyData ? getNextUSG(pregnancyData.currentWeek) : null;
  const selectedComplaintIdx =
    complaintSelection.week === pregnancyData?.currentWeek ? complaintSelection.idx : 0;

  const supplements = useSupplements(pregnancyData?.trimester?.number || 1);
  const tookVitamin = supplements.takenIds.includes('ttd');

  useEffect(() => {
    async function load() {
      const [items, log, iLogs, iLib, jList, pMissions, ppData] = await Promise.all([
        getCompletedItems(),
        getDailyLog(todayStr),
        getIslamicDailyLogs(),
        getIslamicLibraryDone(),
        getJournalEntries(),
        getPapaMissions(),
        getPostpartumData(),
      ]);
      setCompletedItems(items);
      setDailyWater(log?.waterGlasses || 0);
      setIslamicDailyLogs(iLogs || {});
      setIslamicLibraryDone(Array.isArray(iLib) ? iLib : []);
      setJournals(Array.isArray(jList) ? jList : []);
      setPapaMissions(pMissions || {});
      setPostpartumData(ppData || null);
    }
    load();
  }, [todayStr, profile?.childNumber, profile?.hpht]);

  // Keep the Buku KIA 90-tablet counter in sync with the supplement checklist (TTD)
  useEffect(() => {
    let cancelled = false;
    getTTDStats().then((stats) => {
      if (!cancelled && stats) setTtdStats(stats);
    });
    return () => {
      cancelled = true;
    };
  }, [tookVitamin]);

  const handleToggle = async (id) => {
    await toggleChecklistItem(id);
    const updated = await getCompletedItems();
    setCompletedItems(updated);
  };

  const handleWaterClick = async () => {
    const next = Math.min(12, dailyWater + 1);
    setDailyWater(next);
    await updateDailyLog(todayStr, { waterGlasses: next });
  };

  const handleVitaminClick = () => supplements.toggleTaken('ttd');

  const handleToggleIslamicTask = async (taskId) => {
    const updated = await toggleIslamicDailyTask(todayStr, taskId);
    setIslamicDailyLogs(updated);
  };

  const handleSaveJournalFromHome = async (entryData) => {
    await saveJournalEntry(entryData);
    const updatedJournals = await getJournalEntries();
    setJournals(updatedJournals);
  };

  const handleTogglePapaMission = async (missionId) => {
    const updated = await togglePapaMission(todayStr, missionId);
    setPapaMissions(updated || {});
  };

  if (!pregnancyData) return null;

  const weekChecklist = getWeekChecklist(pregnancyData.currentWeek);
  const incompleteThisWeek = weekChecklist.filter((c) => !completedItems.includes(c.id));
  const displayName =
    role === 'mama'
      ? profile.mamaName || profile.name || 'Mama'
      : profile.papaName || profile.partnerName || 'Papa';

  const currentTrimesterNumber = pregnancyData.trimester?.number || 1;
  const audioGuide = getTrimesterAudioGuide(currentTrimesterNumber);
  const todayIslamicIds = Array.isArray(islamicDailyLogs[todayStr])
    ? islamicDailyLogs[todayStr]
    : [];
  const todayPapaIds = Array.isArray(papaMissions[todayStr])
    ? papaMissions[todayStr]
    : [];
  const showPostpartumBanner = pregnancyData.currentWeek >= 35 || Boolean(postpartumData?.born);
  const totalDailyAmalan = Object.values(islamicDailyLogs).reduce(
    (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
    0,
  );
  const totalAmalan = totalDailyAmalan + islamicLibraryDone.length;

  // Order the 6 toolkit shortcuts so tools most needed at the current trimester appear first
  const toolkitCards = [
    {
      path: '/nutrition',
      title: 'Nutrisi & Mitos',
      sub:
        currentTrimesterNumber === 1
          ? 'Porsi kecil ramah mual'
          : currentTrimesterNumber === 2
            ? 'Protein, Zat Besi & DHA'
            : 'Padat gizi & kurma TM 3',
      icon: Apple,
      colorClass: 'home-qa-icon--honey',
      priority: { 1: 1, 2: 2, 3: 5 },
    },
    {
      path: '/doctor-notes',
      title: 'Catatan & USG',
      sub: 'Kunjungan & Analisa AI',
      icon: Stethoscope,
      colorClass: 'home-qa-icon--teal',
      priority: { 1: 2, 2: 1, 3: 3 },
    },
    {
      path: '/calculator',
      title: 'Kalkulator HPL',
      sub: 'Hitung Usia & Tanggal Lahir',
      icon: Calculator,
      colorClass: 'home-qa-icon--blue',
      priority: { 1: 3, 2: 4, 3: 6 },
    },
    {
      path: '/cost-simulator',
      title: 'Simulasi Biaya',
      sub: 'Estimasi Biaya & BPJS',
      icon: Coins,
      colorClass: 'home-qa-icon--gold',
      priority: { 1: 4, 2: 3, 3: 4 },
    },
    {
      path: '/hospital-bag',
      title: 'Tas Bersalin',
      sub:
        currentTrimesterNumber === 3
          ? 'Siapkan & cek kelengkapan'
          : 'Gambaran perlengkapan RS',
      icon: Luggage,
      colorClass: 'home-qa-icon--pink',
      priority: { 1: 5, 2: 5, 3: 2 },
    },
    {
      path: '/labor-tools',
      title: 'Alat Persalinan',
      sub:
        pregnancyData.currentWeek >= 24
          ? 'Gerak Janin & Kontraksi'
          : 'Mulai rutin di Minggu 24+',
      icon: Activity,
      colorClass: 'home-qa-icon--coral',
      priority: { 1: 6, 2: 6, 3: 1 },
    },
  ].sort((a, b) => a.priority[currentTrimesterNumber] - b.priority[currentTrimesterNumber]);

  const stageEncouragement =
    role === 'papa'
      ? currentTrimesterNumber === 1
        ? 'Kehadiran dan kesabaran Papa sangat berarti menemani Mama di awal kehamilan ini.'
        : currentTrimesterNumber === 2
          ? 'Momen hangat untuk makin kompak menyapa si Kecil bersama Mama.'
          : 'Tetap tenang dan siaga ya Pa, sebentar lagi buah hati hadir di pelukan.'
      : currentTrimesterNumber === 1
        ? 'Pelan-pelan saja ya Ma, tubuh Mama sedang bekerja luar biasa merawat kehidupan baru.'
        : currentTrimesterNumber === 2
          ? 'Semangat ya Ma, nikmati fase bertumbuh yang indah bersama si Kecil.'
          : 'Mama hebat sekali sudah sejauh ini, sebentar lagi bertemu buah hati tercinta.';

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
          <p className="text-xs text-secondary" style={{ margin: '4px 0 0', lineHeight: 1.45 }}>
            {stageEncouragement}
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
          className={`home-daily-item home-daily-vitamin-btn ${tookVitamin ? 'home-daily-vitamin-btn--done' : ''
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

      {/* Papa Mode Daily Warm Missions */}
      {role === 'papa' && (
        <HomePapaMissions
          trimesterNumber={currentTrimesterNumber}
          completedIds={todayPapaIds}
          onToggleMission={handleTogglePapaMission}
          mamaName={profile.mamaName || profile.name || 'Mama'}
        />
      )}

      {/* Gentle Postpartum Mode Banner (shown near term >= 35w or once baby is born) */}
      {showPostpartumBanner && (
        <button
          type="button"
          className="home-postpartum-banner card animate-fade-in-up"
          onClick={() => navigate('/postpartum')}
        >
          <div className="home-postpartum-banner__icon" aria-hidden="true">
            <Baby size={20} />
          </div>
          <div className="home-postpartum-banner__body">
            <strong>
              {postpartumData?.born
                ? `Mode Pasca-Persalinan · ${postpartumData.babyName || 'Si Kecil'}`
                : 'Alhamdulillah, Si Kecil Sudah Lahir?'}
            </strong>
            <span>
              {postpartumData?.born
                ? 'Lanjutkan pantauan Nifas 40 Hari, catatan menyusui ASI & checklist imunisasi.'
                : 'Buka Mode Pasca-Persalinan untuk panduan nifas 40 hari, pelacak ASI & jadwal imunisasi.'}
            </span>
          </div>
          <ChevronRight size={18} color="var(--color-text-tertiary)" aria-hidden="true" />
        </button>
      )}

      {/* Today's Supplement & Vitamin Reminders */}
      <HomeSupplementCard
        trimesterNumber={currentTrimesterNumber}
        loaded={supplements.loaded}
        activeReminders={supplements.activeReminders}
        takenIds={supplements.takenIds}
        onToggle={supplements.toggleTaken}
        onOpen={() => navigate('/supplements')}
      />

      {/* Daily Pregnancy Dua Spotlight */}
      <HomeDuaCard
        currentWeek={pregnancyData.currentWeek}
        trimesterNumber={currentTrimesterNumber}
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
                  USG {nextUSG.weekLabel}
                </span>
                <strong className="home-priority-title">{nextUSG.title}</strong>
                <span className="home-priority-sub">{nextUSG.description}</span>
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
              <span className="home-priority-eyebrow">Relaksasi TM {currentTrimesterNumber}</span>
              <strong className="home-priority-title">Audio &amp; Hipnobirthing</strong>
              <span className="home-priority-sub">{audioGuide.shortBanner}</span>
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

      {/* Symptom Tracker & Birth Plan Pair + Balanced 6-Card Toolkit Grid */}
      <section className="section animate-fade-in-up" style={{ animationDelay: '150ms' }}>
        <div className="section-header">
          <h2 className="section-title">Alat &amp; Persiapan Trimester {currentTrimesterNumber}</h2>
        </div>

        <div className="home-priority-pair">
          <button
            type="button"
            className="home-priority-card home-priority-card--symptom card"
            onClick={() => navigate('/symptom-tracker')}
          >
            <div className="home-priority-icon home-priority-icon--symptom" aria-hidden="true">
              <HeartPulse size={20} />
            </div>
            <div className="home-priority-body">
              <span className="home-priority-eyebrow">Check-in Harian</span>
              <strong className="home-priority-title">Pelacak Gejala</strong>
              <span className="home-priority-sub">Catat keluhan, kualitas tidur &amp; rekap untuk dokter</span>
            </div>
            <ChevronRight size={16} color="var(--color-text-tertiary)" aria-hidden="true" />
          </button>

          <button
            type="button"
            className="home-priority-card home-priority-card--birthplan card"
            onClick={() => navigate('/birth-plan')}
          >
            <div className="home-priority-icon home-priority-icon--birthplan" aria-hidden="true">
              <FileHeart size={20} />
            </div>
            <div className="home-priority-body">
              <span className="home-priority-eyebrow">Persiapan Persalinan</span>
              <strong className="home-priority-title">Rencana Persalinan</strong>
              <span className="home-priority-sub">Susun harapan ruang bersalin, IMD &amp; cetak PDF</span>
            </div>
            <ChevronRight size={16} color="var(--color-text-tertiary)" aria-hidden="true" />
          </button>
        </div>

        <div className="home-quick-actions">
          {toolkitCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.path}
                type="button"
                className="home-qa-card card"
                onClick={() => navigate(card.path)}
              >
                <div className={`home-qa-icon-wrap ${card.colorClass}`}>
                  <Icon size={20} aria-hidden="true" />
                </div>
                <div className="home-qa-info">
                  <span className="home-qa-title">{card.title}</span>
                  <span className="home-qa-sub">{card.sub}</span>
                </div>
              </button>
            );
          })}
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
            <p>Keren sekali Ma! Semua persiapan untuk minggu ke-{pregnancyData.currentWeek} sudah tuntas.</p>
          </div>
        ) : incompleteThisWeek.length === 0 ? (
          <div className="home-empty-state card">
            <p>Minggu ini santai dulu ya Ma. Mama tetap bisa mengintip daftar lengkapnya di menu Checklist kapan saja.</p>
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
                      className={`home-complaint-chip ${selectedComplaintIdx === idx ? 'home-complaint-chip--active' : ''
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
