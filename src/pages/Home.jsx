import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  ChevronDown,
  Droplets,
  Pill,
  Plus,
  Check,
  ListChecks,
  Lightbulb,
  CalendarClock,
  Building2,
  Baby,
  AlertCircle,
  Package,
  LayoutGrid,
  ChevronUp,
  Cloud,
  Sparkles,
  BookOpen,
  Dumbbell,
  Clock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isSupabaseConfigured } from '../utils/supabaseClient';
import {
  CLOUD_SYNC_STATE_EVENT,
  getAutoSyncState,
  runAutoSyncNow,
} from '../utils/cloudAutoSync';
import { hapticTap, hapticSuccess } from '../utils/haptics';
import {
  CUSTOM_WEEKLY_TASKS_EVENT,
  YOGA_ACTIVITY_EVENT,
  getCompletedItems,
  getCustomWeeklyTasks,
  toggleChecklistItem,
  toggleCustomWeeklyTask,
  getDailyLog,
  updateDailyLog,
  getTTDStats,
  getIslamicDailyLogs,
  getIslamicLibraryDone,
  getPapaMissions,
  togglePapaMission,
  getPostpartumData,
  getYogaActivity,
} from '../utils/storage';
import { formatDateID, formatLocalYMD } from '../utils/pregnancyCalc';
import { getWeekData, getWeekChecklist } from '../data/weeklyData';
import { matchesRoleScope } from '../data/customWeeklyTaskData';
import { getWeeklyHealthGuide } from '../data/weeklyHealthCareData';
import { getNextUSG } from '../data/usgSchedule';
import { PAPA_DAILY_MISSIONS } from '../data/papaMissionsData';
import { HUB_ROLES, ROLE_SHORTCUTS } from '../data/homeModules';
import { getYogaStats } from '../data/yogaActivityData';
import { PREGNANCY_ARTICLES } from '../data/articlesData';
import { getRoleAvatarSrc } from '../utils/profileAvatars';
import ChecklistItem from '../components/ChecklistItem';
import FetalWombVisualizer from '../components/FetalWombVisualizer';
import HomeBabyNamesCard from '../components/HomeBabyNamesCard';
import HomePapaMissions from '../components/HomePapaMissions';
import PapaTalkReminderCard from '../components/PapaTalkReminderCard';
import HomeDuaCard from '../components/HomeDuaCard';
import VisualGuideMedia from '../components/VisualGuideMedia';
import TrialStatusBanner from '../components/TrialStatusBanner';
import { useSupplements } from '../hooks/useSupplements';
import './Home.css';

function getTimeContext() {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 11) {
    return { greeting: 'Selamat pagi', nudge: 'Waktunya sarapan hangat, berjemur ringan & vitamin pagi' };
  }
  if (hour >= 11 && hour < 15) {
    return { greeting: 'Selamat siang', nudge: 'Jaga hidrasi air putih & asupan gizi seimbang ya' };
  }
  if (hour >= 15 && hour < 18) {
    return { greeting: 'Selamat sore', nudge: 'Cocok untuk jalan santai, peregangan, atau kalsium sore' };
  }
  return { greeting: 'Selamat malam', nudge: 'Waktunya relaksasi, TTD malam & tidur miring kiri nyaman' };
}

function getNextMilestoneLabel(currentWeek, currentDay, babyLabel) {
  if (currentWeek < 13) {
    return `${13 - currentWeek} minggu lagi menuju Trimester 2`;
  }
  if (currentWeek < 28) {
    return `${28 - currentWeek} minggu lagi menuju Trimester 3`;
  }
  if (currentWeek < 37) {
    const daysToTerm = Math.max(1, (37 - currentWeek) * 7 - (currentDay || 0));
    return `${daysToTerm} hari lagi masuk cukup bulan (37 mg)`;
  }
  return `Sudah cukup bulan · Siap menyambut ${babyLabel}`;
}

function readUpcomingCheckup(pregnancyId) {
  try {
    const raw = localStorage.getItem(`bumilceria_next_checkup_${pregnancyId || 'default'}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.date) return null;
    const [y, m, d] = String(parsed.date).split('-').map(Number);
    if (!y || !m || !d) return null;
    const target = new Date(y, m - 1, d);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffDays = Math.round((target.getTime() - today.getTime()) / 86400000);
    if (diffDays < 0 || diffDays > 3) return null;
    return { ...parsed, diffDays };
  } catch {
    return null;
  }
}

function Home() {
  const {
    profile,
    pregnancies,
    activePregnancyId,
    activeHub,
    setActiveHub,
    setRole,
    pregnancyData,
    openAudioModal,
    session,
    entitlement,
  } = useApp();
  const navigate = useNavigate();
  const baseUrl = import.meta.env.BASE_URL;
  const tabRefs = useRef({});
  const celebrationTimerRef = useRef(null);

  const todayStr = formatLocalYMD(new Date());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [completedItems, setCompletedItems] = useState([]);
  const [customWeeklyTasks, setCustomWeeklyTasks] = useState([]);
  const [dailyWater, setDailyWater] = useState(0);
  const [ttdStats, setTtdStats] = useState({ count: 0, target: 90, pct: 0 });
  const [islamicDailyLogs, setIslamicDailyLogs] = useState({});
  const [islamicLibraryDone, setIslamicLibraryDone] = useState([]);
  const [papaMissions, setPapaMissions] = useState({});
  const [postpartumData, setPostpartumData] = useState(null);
  const [yogaActivity, setYogaActivity] = useState(null);
  const [showTips, setShowTips] = useState(false);
  const [expandedHub, setExpandedHub] = useState(null);
  const [celebrationMsg, setCelebrationMsg] = useState('');
  const [syncState, setSyncState] = useState(() => getAutoSyncState());
  const [complaintSelection, setComplaintSelection] = useState({
    week: pregnancyData?.currentWeek,
    idx: 0,
  });

  const canCloudSync = isSupabaseConfigured && Boolean(session) && !session?.isGuest;
  const upcomingCheckup = readUpcomingCheckup(activePregnancyId);

  useEffect(() => {
    const onSyncChange = (e) => {
      setSyncState(e?.detail || getAutoSyncState());
    };
    window.addEventListener(CLOUD_SYNC_STATE_EVENT, onSyncChange);
    return () => {
      window.removeEventListener(CLOUD_SYNC_STATE_EVENT, onSyncChange);
      if (celebrationTimerRef.current) window.clearTimeout(celebrationTimerRef.current);
    };
  }, []);

  const showCelebration = (msg) => {
    hapticSuccess();
    setCelebrationMsg(msg);
    if (celebrationTimerRef.current) window.clearTimeout(celebrationTimerRef.current);
    celebrationTimerRef.current = window.setTimeout(() => {
      setCelebrationMsg('');
    }, 3400);
  };

  const currentWeek = pregnancyData?.currentWeek || 1;
  const currentTrimesterNumber = pregnancyData?.trimester?.number || 1;
  const weekData = pregnancyData ? getWeekData(currentWeek) : null;
  const healthGuide = pregnancyData ? getWeeklyHealthGuide(currentWeek) : null;
  const nextUSG = pregnancyData ? getNextUSG(currentWeek) : null;
  const selectedComplaintIdx =
    complaintSelection.week === currentWeek ? complaintSelection.idx : 0;

  const supplements = useSupplements(currentTrimesterNumber);
  const tookVitamin = supplements.takenIds.includes('ttd');

  const fetchHomeSnapshot = useCallback(async () => {
    const [items, customTasks, log, iLogs, iLib, pMissions, ppData, yAct] = await Promise.all([
      getCompletedItems(),
      getCustomWeeklyTasks(),
      getDailyLog(todayStr),
      getIslamicDailyLogs(),
      getIslamicLibraryDone(),
      getPapaMissions(),
      getPostpartumData(),
      getYogaActivity(),
    ]);
    return { items, customTasks, log, iLogs, iLib, pMissions, ppData, yAct };
  }, [todayStr]);

  const applyHomeSnapshot = useCallback((snapshot) => {
    setCompletedItems(Array.isArray(snapshot.items) ? snapshot.items : []);
    setCustomWeeklyTasks(Array.isArray(snapshot.customTasks) ? snapshot.customTasks : []);
    setDailyWater(snapshot.log?.waterGlasses || 0);
    setIslamicDailyLogs(snapshot.iLogs || {});
    setIslamicLibraryDone(Array.isArray(snapshot.iLib) ? snapshot.iLib : []);
    setPapaMissions(snapshot.pMissions || {});
    setPostpartumData(snapshot.ppData || null);
    setYogaActivity(snapshot.yAct || null);
  }, []);

  const handleRetryLoad = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const snapshot = await fetchHomeSnapshot();
      applyHomeSnapshot(snapshot);
    } catch {
      setLoadError('Sebagian ringkasan harian gagal dimuat. Coba muat ulang.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    fetchHomeSnapshot()
      .then((snapshot) => {
        if (cancelled) return;
        applyHomeSnapshot(snapshot);
        setLoadError('');
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError('Sebagian ringkasan harian gagal dimuat. Coba muat ulang.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [fetchHomeSnapshot, applyHomeSnapshot, profile?.childNumber, profile?.hpht]);

  useEffect(() => {
    let cancelled = false;
    getTTDStats()
      .then((stats) => {
        if (!cancelled && stats) setTtdStats(stats);
      })
      .catch(() => {
        // Keep previous stats on transient read failure
      });
    return () => {
      cancelled = true;
    };
  }, [tookVitamin]);

  useEffect(() => {
    const refreshCustom = () => {
      getCustomWeeklyTasks().then((list) => {
        setCustomWeeklyTasks(Array.isArray(list) ? list : []);
      });
    };
    const refreshYoga = () => {
      getYogaActivity().then((data) => {
        setYogaActivity(data || null);
      });
    };
    window.addEventListener(CUSTOM_WEEKLY_TASKS_EVENT, refreshCustom);
    window.addEventListener(YOGA_ACTIVITY_EVENT, refreshYoga);
    return () => {
      window.removeEventListener(CUSTOM_WEEKLY_TASKS_EVENT, refreshCustom);
      window.removeEventListener(YOGA_ACTIVITY_EVENT, refreshYoga);
    };
  }, []);

  const handleToggleChecklist = async (id) => {
    hapticTap();
    if (String(id).startsWith('cwt_')) {
      const updatedCustom = await toggleCustomWeeklyTask(id);
      setCustomWeeklyTasks(Array.isArray(updatedCustom) ? updatedCustom : []);
      return;
    }
    await toggleChecklistItem(id);
    const updated = await getCompletedItems();
    setCompletedItems(Array.isArray(updated) ? updated : []);
  };

  const handleWaterClick = async () => {
    const next = Math.min(12, dailyWater + 1);
    setDailyWater(next);
    if (dailyWater < 8 && next === 8) {
      showCelebration('Alhamdulillah, target 8 gelas air hari ini tercapai!');
    } else {
      hapticTap();
    }
    await updateDailyLog(todayStr, { waterGlasses: next });
  };

  const handleVitaminClick = () => {
    const willBeDone = !tookVitamin;
    supplements.toggleTaken('ttd');
    if (willBeDone) {
      showCelebration('MasyaAllah, TTD hari ini tercatat! Jaga energi Mama & Si Kecil.');
    } else {
      hapticTap();
    }
  };

  const handleTogglePapaMission = async (missionId) => {
    const updated = await togglePapaMission(todayStr, missionId);
    setPapaMissions(updated || {});
    const nextIds = Array.isArray(updated?.[todayStr]) ? updated[todayStr] : [];
    if (papaTotalCount > 0 && papaDoneCount < papaTotalCount && nextIds.length >= papaTotalCount) {
      showCelebration('Keren Pa! Semua misi hangat hari ini tuntas.');
    } else {
      hapticTap();
    }
  };

  const handleShortcutClick = (item) => {
    if (item.action === 'audio') {
      openAudioModal();
      return;
    }
    if (activeHub === 'papa' && item.path === '/checklist') {
      setRole('papa');
    } else if (activeHub === 'mama' && item.path === '/checklist') {
      setRole('mama');
    }
    if (item.path) {
      navigate(item.path);
    }
  };

  const handleHubKeyDown = (event, currentIndex) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const nextIndex = (currentIndex + step + HUB_ROLES.length) % HUB_ROLES.length;
    const nextRole = HUB_ROLES[nextIndex];
    setActiveHub(nextRole.id);
    tabRefs.current[nextRole.id]?.focus();
  };

  if (!pregnancyData) {
    return (
      <div className="page-content home-page" id="home-page">
        <div className="card home-empty-state">
          <p>Data kehamilan belum lengkap. Lengkapi HPHT di halaman Profil agar ringkasan mingguan tampil.</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate('/profile')}>
            Buka Profil
          </button>
        </div>
      </div>
    );
  }

  const mamaName = profile?.mamaName || profile?.name || 'Mama';
  const papaName = profile?.papaName || profile?.partnerName || 'Papa';
  const babyLabel = profile?.babyNickname || 'Si Kecil';

  const builtInMamaWeekChecklist = getWeekChecklist(currentWeek, 'mama');
  const customMamaWeekItems = customWeeklyTasks
    .filter((t) => Number(t.week) === Number(currentWeek) && matchesRoleScope(t.role, 'mama'))
    .map((t) => ({
      id: t.id,
      text: `${t.title}${t.time ? ` (${t.time})` : ''}`,
      week: t.week,
      priority: t.priority,
      isCustom: true,
      completed: Boolean(t.completed),
    }));
  const weekChecklist = [...customMamaWeekItems, ...builtInMamaWeekChecklist];
  const incompleteThisWeek = weekChecklist.filter((c) =>
    c.isCustom ? !c.completed : !completedItems.includes(c.id),
  );

  const customPapaWeekItems = customWeeklyTasks
    .filter((t) => Number(t.week) === Number(currentWeek) && matchesRoleScope(t.role, 'papa'))
    .map((t) => ({
      id: t.id,
      text: `${t.title}${t.time ? ` (${t.time})` : ''}`,
      week: t.week,
      priority: t.priority,
      isCustom: true,
      completed: Boolean(t.completed),
    }));
  const incompletePapaCustomThisWeek = customPapaWeekItems.filter((c) => !c.completed);

  const todayPapaIds = Array.isArray(papaMissions[todayStr]) ? papaMissions[todayStr] : [];
  const papaTrimesterMissions = PAPA_DAILY_MISSIONS[currentTrimesterNumber] || PAPA_DAILY_MISSIONS[1];
  const papaDoneCount = papaTrimesterMissions.filter((m) => todayPapaIds.includes(m.id)).length;
  const papaTotalCount = papaTrimesterMissions.length;

  const todayIslamicIds = Array.isArray(islamicDailyLogs[todayStr]) ? islamicDailyLogs[todayStr] : [];
  const totalAmalanToday = todayIslamicIds.length;
  const hasSavedAmalan = totalAmalanToday > 0 || islamicLibraryDone.length > 0;
  const showPostpartumBadge = currentWeek >= 35 || Boolean(postpartumData?.born);

  const activeRoleMeta = HUB_ROLES.find((r) => r.id === activeHub) || HUB_ROLES[0];
  const activeShortcuts = ROLE_SHORTCUTS[activeHub] || ROLE_SHORTCUTS.mama;
  const coreShortcuts = activeShortcuts.filter((s) => s.tier === 'core');
  const moreShortcuts = activeShortcuts.filter((s) => s.tier !== 'core');
  const isLauncherExpanded = expandedHub === activeHub;
  const moreGroups = moreShortcuts.reduce((acc, item) => {
    const label = item.group || 'Fitur Lainnya';
    const existing = acc.find((g) => g.label === label);
    if (existing) existing.items.push(item);
    else acc.push({ label, items: [item] });
    return acc;
  }, []);

  const timeContext = getTimeContext();
  const nextMilestoneText = getNextMilestoneLabel(
    currentWeek,
    pregnancyData.currentDay,
    babyLabel,
  );

  const hubGreeting =
    activeHub === 'mama'
      ? `${timeContext.greeting}, ${mamaName}`
      : activeHub === 'papa'
        ? `${timeContext.greeting}, ${papaName}`
        : `Halo, ${babyLabel}`;

  const getRoleTabStat = (roleId) => {
    if (loading) return 'Memuat...';
    if (roleId === 'mama') return `${dailyWater}/8 gelas`;
    if (roleId === 'papa') return `${papaDoneCount}/${papaTotalCount} misi`;
    return `Mg ${currentWeek}`;
  };

  const yogaStats = yogaActivity ? getYogaStats(yogaActivity, todayStr) : null;

  const featuredArticles = (() => {
    const byId = (id) => PREGNANCY_ARTICLES.find((a) => a.id === id);
    const preferredIds =
      currentTrimesterNumber === 1
        ? ['flek-implantasi-vs-bahaya', 'tanda-bahaya-kia', 'jadwal-anc-6x-tes-lab']
        : currentTrimesterNumber === 2
          ? ['braxton-vs-asli', 'preeklamsia-bengkak-normal', 'gerakan-janin-kick-count']
          : ['braxton-vs-asli', 'ketuban-vs-keputihan', 'perawatan-bayi-baru-lahir-101'];
    const picked = preferredIds.map(byId).filter(Boolean);
    return picked.length > 0 ? picked : PREGNANCY_ARTICLES.slice(0, 3);
  })();

  const papaArticles = PREGNANCY_ARTICLES.filter((a) => a.category === 'ayah').slice(0, 3);
  const babyArticles = PREGNANCY_ARTICLES.filter((a) => a.category === 'bayi').slice(0, 3);

  const getShortcutBadge = (badgeKey) => {
    if (!badgeKey) return null;
    if (badgeKey === 'supplements' && supplements.loaded && supplements.totalCount > 0) {
      return `${supplements.doneCount}/${supplements.totalCount}`;
    }
    if (badgeKey === 'amalan' && hasSavedAmalan && totalAmalanToday > 0) {
      return `${totalAmalanToday} hr ini`;
    }
    if (badgeKey === 'nextUsg' && nextUSG?.weekLabel) {
      return nextUSG.weekLabel;
    }
    if (badgeKey === 'kick' && currentWeek >= 24) {
      return 'Aktif';
    }
    if (badgeKey === 'postpartum' && showPostpartumBadge) {
      return postpartumData?.born ? 'Lahir' : 'Siap';
    }
    if (badgeKey === 'yoga' && yogaStats) {
      return `${yogaStats.daysPracticedThisWeek}/${yogaStats.weeklyGoal} hr`;
    }
    return null;
  };

  const activeComplaint =
    healthGuide?.complaints?.[selectedComplaintIdx] || healthGuide?.complaints?.[0] || null;

  return (
    <div className="page-content home-page" id="home-page">
      {/* Slim Pregnancy Pulse Strip */}
      <header className="home-pulse card animate-fade-in-up" aria-label="Ringkasan usia kehamilan">
        <div className="home-pulse__row">
          <div className="home-pulse__left">
            <button
              type="button"
              className="home-child-pill"
              onClick={() => navigate('/profile')}
              aria-label={`Kelola data Anak ke-${profile?.childNumber || 1} di Profil`}
            >
              <span>
                Anak ke-{profile?.childNumber || 1}
                {profile?.babyNickname ? ` · ${profile.babyNickname}` : ''}
                {pregnancies?.length > 1 ? ` (${pregnancies.length})` : ''}
              </span>
              <ChevronRight size={13} aria-hidden="true" />
            </button>
            <h1 className="home-pulse__title">{hubGreeting}</h1>
            <p className="home-pulse__meta tabular-nums">
              {pregnancyData.trimester.label} · Mg {currentWeek}, Hr {pregnancyData.currentDay} · HPL{' '}
              {formatDateID(pregnancyData.dueDate)}
            </p>
          </div>

          <div className="home-pulse__metric tabular-nums" aria-label={`Progres ${pregnancyData.exactProgress} persen`}>
            <strong className="home-pulse__pct">{pregnancyData.exactProgress}%</strong>
            <span className="home-pulse__days">{pregnancyData.daysRemaining} hr lagi</span>
          </div>
        </div>

        <div
          className="home-pulse__bar"
          role="progressbar"
          aria-valuenow={pregnancyData.exactProgress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Persentase perjalanan kehamilan"
        >
          <div
            className="home-pulse__bar-fill"
            style={{ width: `${Math.max(2, pregnancyData.exactProgress)}%` }}
          />
        </div>

        <div className="home-pulse__footer">
          <span className="home-pulse__milestone tabular-nums">
            <Sparkles size={12} aria-hidden="true" />
            <span>{nextMilestoneText}</span>
          </span>
          {activeHub === 'mama' && (
            <span className="home-pulse__nudge">{timeContext.nudge}</span>
          )}
        </div>
      </header>

      {celebrationMsg && (
        <div className="home-celebration-toast animate-scale-in" role="status" aria-live="polite">
          <Sparkles size={16} aria-hidden="true" />
          <span>{celebrationMsg}</span>
        </div>
      )}

      {canCloudSync && (syncState.syncing || syncState.pending) && (
        <button
          type="button"
          className={`home-sync-pill ${syncState.syncing ? 'home-sync-pill--busy' : ''}`}
          onClick={() => {
            if (!syncState.syncing) runAutoSyncNow();
          }}
          disabled={syncState.syncing}
        >
          <Cloud size={14} aria-hidden="true" />
          <span>
            {syncState.syncing
              ? 'Menyinkronkan catatan ke cloud...'
              : 'Ada perubahan belum terunggah · Ketuk untuk sinkronkan'}
          </span>
        </button>
      )}

      {loadError && (
        <div className="home-error-banner" role="alert">
          <AlertCircle size={16} aria-hidden="true" />
          <span>{loadError}</span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={handleRetryLoad}>
            Coba Lagi
          </button>
        </div>
      )}

      {/* Upper Layer: 3-Role Cartoon Hub Selector (Mama | Papa | Si Kecil) */}
      <section className="home-hub-selector" aria-label="Pilih ruang peran keluarga">
        <div className="home-hub-tabs" role="tablist" aria-label="Menu utama Mama, Papa, dan Si Kecil">
          {HUB_ROLES.map((item, idx) => {
            const isSelected = activeHub === item.id;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  tabRefs.current[item.id] = el;
                }}
                id={`hub-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls="home-hub-panel"
                tabIndex={isSelected ? 0 : -1}
                className={`home-hub-tab home-hub-tab--${item.id} ${
                  isSelected ? 'home-hub-tab--active' : ''
                }`}
                onClick={() => setActiveHub(item.id)}
                onKeyDown={(e) => handleHubKeyDown(e, idx)}
              >
                <div className="home-hub-tab__avatar-wrap">
                  <img
                    src={getRoleAvatarSrc(profile, item.id, baseUrl)}
                    alt={item.avatarAlt}
                    width={56}
                    height={56}
                    fetchPriority={isSelected ? 'high' : 'auto'}
                    className="home-hub-tab__avatar"
                  />
                </div>
                <span className="home-hub-tab__name">{item.label}</span>
                <span className="home-hub-tab__stat tabular-nums">{getRoleTabStat(item.id)}</span>
                <span className="home-hub-tab__indicator" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Role Compact Homepage Panel */}
      <div
        id="home-hub-panel"
        role="tabpanel"
        aria-labelledby={`hub-tab-${activeHub}`}
        className={`home-hub-panel home-hub-panel--${activeHub}`}
      >
        {/* Block 1: Compact Illustrated Role Spotlight */}
        <section
          className={`home-spotlight home-spotlight--${activeHub} card`}
          aria-label={`Ringkasan ${activeRoleMeta.label}`}
        >
          <div className="home-spotlight__media">
            <img
              src={`${baseUrl}${activeRoleMeta.heroImg}`}
              alt={activeRoleMeta.heroAlt}
              width={92}
              height={92}
              fetchPriority="high"
              className="home-spotlight__img"
            />
          </div>

          <div className="home-spotlight__body">
            {activeHub === 'mama' && (
              <>
                <span className="home-spotlight__eyebrow">Fokus Mama · Minggu {currentWeek}</span>
                <h2 className="home-spotlight__title">
                  {healthGuide?.focusTitle || 'Jaga hidrasi dan istirahat cukup'}
                </h2>
                <div className="home-spotlight__controls">
                  <button
                    type="button"
                    className="home-quick-pill home-quick-pill--water"
                    onClick={handleWaterClick}
                    disabled={dailyWater >= 12}
                    aria-label={`Tambah asupan air minum, saat ini ${dailyWater} dari 8 gelas`}
                  >
                    <Droplets size={15} aria-hidden="true" />
                    <span className="tabular-nums">Air {dailyWater}/8</span>
                    <span className="home-quick-pill__plus" aria-hidden="true">
                      <Plus size={12} />1
                    </span>
                  </button>

                  <button
                    type="button"
                    className={`home-quick-pill home-quick-pill--ttd ${
                      tookVitamin ? 'home-quick-pill--done' : ''
                    }`}
                    onClick={handleVitaminClick}
                    aria-pressed={tookVitamin}
                  >
                    {tookVitamin ? (
                      <Check size={15} strokeWidth={2.75} aria-hidden="true" />
                    ) : (
                      <Pill size={15} aria-hidden="true" />
                    )}
                    <span className="tabular-nums">TTD {ttdStats.count}/90</span>
                  </button>
                </div>
              </>
            )}

            {activeHub === 'papa' && (
              <>
                <span className="home-spotlight__eyebrow">
                  Siaga Papa · Trimester {currentTrimesterNumber}
                </span>
                <h2 className="home-spotlight__title">
                  {papaDoneCount === papaTotalCount
                    ? 'Semua misi hangat hari ini tuntas'
                    : `${papaDoneCount} dari ${papaTotalCount} misi hari ini selesai`}
                </h2>
                <div className="home-spotlight__controls">
                  <button
                    type="button"
                    className="home-quick-pill home-quick-pill--papa"
                    onClick={() => navigate('/hospitals')}
                  >
                    <Building2 size={15} aria-hidden="true" />
                    <span>Faskes &amp; IGD 24 Jam</span>
                    <ChevronRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </>
            )}

            {activeHub === 'baby' && (
              <>
                <span className="home-spotlight__eyebrow">
                  Tumbuh Kembang {babyLabel} · Minggu {currentWeek}
                </span>
                <h2 className="home-spotlight__title">
                  {weekData
                    ? /^(sebesar|seukuran)\b/i.test(weekData.babySize || '')
                      ? weekData.babySize
                      : `Seukuran ${weekData.babySize}`
                    : `Pantau ${babyLabel}`}
                </h2>
                {weekData?.babyDevelopment && (
                  <p className="home-spotlight__desc">{weekData.babyDevelopment}</p>
                )}
                <div className="home-spotlight__controls">
                  {nextUSG && (
                    <button
                      type="button"
                      className="home-quick-pill home-quick-pill--usg"
                      onClick={() => navigate('/usg-tracker')}
                    >
                      <CalendarClock size={15} aria-hidden="true" />
                      <span>USG {nextUSG.weekLabel}: {nextUSG.title}</span>
                      <ChevronRight size={14} aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    className="home-quick-pill home-quick-pill--usg"
                    onClick={() => navigate('/profile?edit=names')}
                    aria-label={
                      profile?.babyNickname
                        ? `Ubah nama panggilan anak ${profile.babyNickname}`
                        : 'Tambahkan nama panggilan anak (opsional)'
                    }
                  >
                    <Baby size={15} aria-hidden="true" />
                    <span>
                      {profile?.babyNickname
                        ? `Panggilan: ${profile.babyNickname}`
                        : 'Beri panggilan anak'}
                    </span>
                    <ChevronRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Trial Countdown / Expired Banner (only shown in final 7 days or when expired) */}
        <TrialStatusBanner entitlement={entitlement} />

        {/* Smart Upcoming Checkup Strip (only shown H-3 to H-0) */}
        {upcomingCheckup && (
          <button
            type="button"
            className="home-checkup-strip card"
            onClick={() => navigate('/checkup-prep')}
          >
            <span className="home-checkup-strip__icon" aria-hidden="true">
              <CalendarClock size={18} />
            </span>
            <span className="home-checkup-strip__text">
              <strong>
                {upcomingCheckup.diffDays === 0
                  ? `Jadwal Kontrol Hari Ini${upcomingCheckup.time ? ` · ${upcomingCheckup.time}` : ''}`
                  : upcomingCheckup.diffDays === 1
                    ? `Jadwal Kontrol Besok${upcomingCheckup.time ? ` · ${upcomingCheckup.time}` : ''}`
                    : `Kontrol Dokter ${upcomingCheckup.diffDays} Hari Lagi`}
              </strong>
              <span>
                {[upcomingCheckup.doctor, upcomingCheckup.clinic].filter(Boolean).join(' · ') ||
                  'Ketuk untuk buka Ringkasan Siap Masuk Ruang Dokter'}
              </span>
            </span>
            <ChevronRight size={16} color="var(--color-text-tertiary)" aria-hidden="true" />
          </button>
        )}

        {/* Compact Low-Stock Supplement Strip (only shown when tracked stock <= threshold) */}
        {supplements.loaded &&
          supplements.lowStockReminders.length > 0 &&
          activeHub !== 'baby' && (
            <button
              type="button"
              className="home-stock-strip card"
              onClick={() => navigate('/supplements?tab=stok')}
            >
              <span className="home-stock-strip__icon" aria-hidden="true">
                <Package size={18} />
              </span>
              <span className="home-stock-strip__text">
                <strong>
                  {supplements.lowStockReminders.length === 1
                    ? supplements.lowStockReminders[0].stock.remaining <= 0
                      ? `Stok ${supplements.lowStockReminders[0].name} habis`
                      : `Stok ${supplements.lowStockReminders[0].name} tinggal ${supplements.lowStockReminders[0].stock.remaining} ${supplements.lowStockReminders[0].stock.unit}`
                    : `${supplements.lowStockReminders.length} suplemen hampir habis`}
                </strong>
                <span>Ketuk untuk cek stok &amp; titip beli sebelum habis</span>
              </span>
              <ChevronRight size={16} color="var(--color-text-tertiary)" aria-hidden="true" />
            </button>
          )}

        {/* Gentle Postpartum Shortcut Strip (only near term >= 35w or born) */}
        {showPostpartumBadge && activeHub !== 'papa' && (
          <button
            type="button"
            className="home-postpartum-strip card"
            onClick={() => navigate('/postpartum')}
          >
            <span className="home-postpartum-strip__icon" aria-hidden="true">
              <Baby size={18} />
            </span>
            <span className="home-postpartum-strip__text">
              <strong>
                {postpartumData?.born
                  ? `Mode Pasca-Persalinan · ${postpartumData.babyName || babyLabel}`
                  : 'Si Kecil Sudah Lahir? Buka Mode Nifas & ASI'}
              </strong>
            </span>
            <ChevronRight size={16} color="var(--color-text-tertiary)" aria-hidden="true" />
          </button>
        )}

        {/* Block 2: Compact Icon-Shortcut Feature Launcher (5 Prioritas + Selengkapnya) */}
        <section className="home-launcher" aria-labelledby="home-launcher-heading">
          <div className="home-launcher__head">
            <h2 id="home-launcher-heading" className="home-launcher__title">
              Menu Utama {activeRoleMeta.label}
            </h2>
            {moreShortcuts.length > 0 ? (
              <button
                type="button"
                className="home-launcher__toggle-btn"
                onClick={() => setExpandedHub(isLauncherExpanded ? null : activeHub)}
                aria-expanded={isLauncherExpanded}
                aria-controls="home-more-shortcuts"
              >
                <span>{isLauncherExpanded ? 'Ringkas' : `Semua (${activeShortcuts.length})`}</span>
                {isLauncherExpanded ? (
                  <ChevronUp size={15} aria-hidden="true" />
                ) : (
                  <ChevronDown size={15} aria-hidden="true" />
                )}
              </button>
            ) : (
              <span className="home-launcher__hint">{activeRoleMeta.shortTag}</span>
            )}
          </div>

          <div className="home-shortcut-grid">
            {coreShortcuts.map((item) => {
              const Icon = item.icon;
              const badge = getShortcutBadge(item.badgeKey);
              return (
                <button
                  key={`${activeHub}-${item.id}`}
                  type="button"
                  className="home-shortcut-tile card"
                  onClick={() => handleShortcutClick(item)}
                >
                  {badge && (
                    <span className="home-shortcut-tile__badge tabular-nums">{badge}</span>
                  )}
                  <span
                    className={`home-shortcut-tile__icon home-shortcut-tile__icon--${item.tone}`}
                    aria-hidden="true"
                  >
                    <Icon size={21} strokeWidth={2} />
                  </span>
                  <span className="home-shortcut-tile__label">{item.label}</span>
                </button>
              );
            })}

            {moreShortcuts.length > 0 && (
              <button
                type="button"
                className={`home-shortcut-tile home-shortcut-tile--more card ${
                  isLauncherExpanded ? 'home-shortcut-tile--more-open' : ''
                }`}
                onClick={() => setExpandedHub(isLauncherExpanded ? null : activeHub)}
                aria-expanded={isLauncherExpanded}
                aria-controls="home-more-shortcuts"
              >
                {!isLauncherExpanded && (
                  <span className="home-shortcut-tile__badge tabular-nums">
                    +{moreShortcuts.length}
                  </span>
                )}
                <span className="home-shortcut-tile__icon home-shortcut-tile__icon--more" aria-hidden="true">
                  {isLauncherExpanded ? (
                    <ChevronUp size={21} strokeWidth={2.2} />
                  ) : (
                    <LayoutGrid size={20} strokeWidth={2} />
                  )}
                </span>
                <span className="home-shortcut-tile__label">
                  {isLauncherExpanded ? 'Ringkas' : 'Selengkapnya'}
                </span>
              </button>
            )}
          </div>

          {isLauncherExpanded && moreGroups.length > 0 && (
            <div id="home-more-shortcuts" className="home-more-panel">
              {moreGroups.map((group) => (
                <div key={group.label} className="home-more-group">
                  <span className="home-more-group__label">{group.label}</span>
                  <div className="home-shortcut-grid">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const badge = getShortcutBadge(item.badgeKey);
                      return (
                        <button
                          key={`${activeHub}-${item.id}`}
                          type="button"
                          className="home-shortcut-tile card"
                          onClick={() => handleShortcutClick(item)}
                        >
                          {badge && (
                            <span className="home-shortcut-tile__badge tabular-nums">{badge}</span>
                          )}
                          <span
                            className={`home-shortcut-tile__icon home-shortcut-tile__icon--${item.tone}`}
                            aria-hidden="true"
                          >
                            <Icon size={21} strokeWidth={2} />
                          </span>
                          <span className="home-shortcut-tile__label">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Block 3: Single Brief Contextual Module Per Role */}
        {activeHub === 'mama' && (
          <section className="home-brief-section" aria-label="Ayat pilihan, checklist, dan tips Mama">
            <HomeDuaCard
              currentWeek={currentWeek}
              trimesterNumber={currentTrimesterNumber}
              role="mama"
              onOpenAll={(path) => navigate(path)}
            />

            <div className="home-launcher__head">
              <h2 className="home-launcher__title">
                <ListChecks size={17} aria-hidden="true" />
                <span>Checklist Minggu {currentWeek}</span>
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setRole('mama');
                    navigate('/checklist?add=1');
                  }}
                >
                  <Plus size={14} aria-hidden="true" />
                  <span>Atur</span>
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setRole('mama');
                    navigate('/checklist');
                  }}
                >
                  <span>Semua</span>
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
              </div>
            </div>

            {incompleteThisWeek.length === 0 ? (
              <div className="home-compact-done card">
                <Check size={16} aria-hidden="true" />
                <span>
                  {weekChecklist.length > 0
                    ? `Semua checklist minggu ${currentWeek} sudah selesai.`
                    : `Minggu ${currentWeek} tidak ada tugas khusus. Ketuk "Atur" untuk tambah jadwal.`}
                </span>
              </div>
            ) : (
              <div className="home-checklist">
                {incompleteThisWeek.slice(0, 2).map((item) => (
                  <ChecklistItem
                    key={item.id}
                    item={item}
                    isCompleted={item.isCustom ? item.completed : completedItems.includes(item.id)}
                    onToggle={handleToggleChecklist}
                  />
                ))}
                {incompleteThisWeek.length > 2 && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-full btn-sm"
                    onClick={() => {
                      setRole('mama');
                      navigate('/checklist');
                    }}
                  >
                    Lihat +{incompleteThisWeek.length - 2} tugas lainnya
                  </button>
                )}
              </div>
            )}

            {/* Collapsible Tips & Natural Remedies (closed by default to keep Home uncramped) */}
            {weekData && (
              <div className="home-tips-drawer card">
                <button
                  type="button"
                  className="home-tips-drawer__trigger"
                  onClick={() => setShowTips((prev) => !prev)}
                  aria-expanded={showTips}
                  aria-controls="home-tips-panel"
                >
                  <span className="home-tips-drawer__left">
                    <Lightbulb size={17} color="var(--color-accent-dark)" aria-hidden="true" />
                    <span>Tips &amp; Solusi Keluhan Minggu {currentWeek}</span>
                  </span>
                  <ChevronDown
                    size={17}
                    className={`home-tips-drawer__chevron ${showTips ? 'home-tips-drawer__chevron--open' : ''}`}
                    aria-hidden="true"
                  />
                </button>

                {showTips && (
                  <div id="home-tips-panel" className="home-tips-drawer__body">
                    <p className="home-tips-drawer__lead">{weekData.mamaTips}</p>
                    {healthGuide?.complaints?.length > 0 && activeComplaint && (
                      <div className="home-tips-symptoms">
                        <div className="home-complaint-chips" role="group" aria-label="Pilih keluhan minggu ini">
                          {healthGuide.complaints.map((c, idx) => (
                            <button
                              key={c.id}
                              type="button"
                              aria-pressed={selectedComplaintIdx === idx}
                              className={`home-complaint-chip ${
                                selectedComplaintIdx === idx ? 'home-complaint-chip--active' : ''
                              }`}
                              onClick={() => setComplaintSelection({ week: currentWeek, idx })}
                            >
                              {c.label}
                            </button>
                          ))}
                        </div>
                        {activeComplaint.visualGuide && (
                          <div className="home-tip-visual">
                            <VisualGuideMedia
                              gifSrc={activeComplaint.visualGuide.gif}
                              stillSrc={activeComplaint.visualGuide.image}
                              alt={activeComplaint.visualGuide.alt}
                              stillWidth={activeComplaint.visualGuide.image?.includes('hero-') ? 512 : 800}
                              stillHeight={activeComplaint.visualGuide.image?.includes('hero-') ? 512 : 600}
                              className="home-tip-visual__img"
                            />
                            <div className="home-tip-visual__caption">
                              <strong>{activeComplaint.visualGuide.title}</strong>
                              <span>{activeComplaint.visualGuide.cue}</span>
                            </div>
                          </div>
                        )}
                        <div className="home-remedy-tiers">
                          <div>
                            <strong>1. Kebiasaan:</strong> {activeComplaint.activityFirst[0]}
                          </div>
                          <div>
                            <strong>2. Alami:</strong> {activeComplaint.herbalNatural[0]}
                          </div>
                          <div>
                            <strong>3. Medis Aman:</strong> {activeComplaint.supplementOrMed}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Compact Yoga Activity & Reminder Summary Strip */}
            <button
              type="button"
              className="home-yoga-strip card"
              onClick={() => navigate('/prenatal-yoga')}
            >
              <span className="home-yoga-strip__icon" aria-hidden="true">
                <Dumbbell size={19} />
              </span>
              <span className="home-yoga-strip__body">
                <strong>Yoga Prenatal &amp; Pengingat</strong>
                <span className="tabular-nums">
                  {yogaStats
                    ? yogaStats.doneToday
                      ? `Sudah latihan hari ini · ${yogaStats.minutesThisWeek} mnt minggu ini`
                      : yogaActivity?.reminderEnabled && yogaActivity?.reminderTime
                        ? `Pengingat aktif pukul ${yogaActivity.reminderTime} · Target ${yogaStats.weeklyGoal} hr/mg`
                        : 'Atur pengingat rutin & catat aktivitas yoga harian'
                    : 'Panduan gerakan aman, pengingat & riwayat latihan'}
                </span>
              </span>
              {yogaStats && (
                <span className="home-yoga-strip__pill tabular-nums">
                  {yogaStats.daysPracticedThisWeek}/{yogaStats.weeklyGoal} hr
                </span>
              )}
              <ChevronRight size={16} color="var(--color-text-tertiary)" aria-hidden="true" />
            </button>

            {/* Kolom Artikel & Pengetahuan Pilihan */}
            <div className="home-articles-block">
              <div className="home-launcher__head">
                <h2 className="home-launcher__title">
                  <BookOpen size={17} aria-hidden="true" />
                  <span>Artikel &amp; Pengetahuan</span>
                </h2>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => navigate('/articles')}
                >
                  <span>Semua ({PREGNANCY_ARTICLES.length})</span>
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
              </div>
              <div className="home-articles-list">
                {featuredArticles.map((art) => (
                  <button
                    key={art.id}
                    type="button"
                    className="home-article-card card"
                    onClick={() => navigate(`/articles?id=${art.id}`)}
                  >
                    <span className="home-article-card__body">
                      <span className="home-article-card__meta">
                        <span>{art.badge || 'Panduan KIA'}</span>
                        <span className="home-article-card__time tabular-nums">
                          <Clock size={11} aria-hidden="true" />
                          {art.readMinutes} mnt
                        </span>
                      </span>
                      <strong className="home-article-card__title">{art.title}</strong>
                      <span className="home-article-card__summary">{art.summary}</span>
                    </span>
                    <ChevronRight size={16} color="var(--color-text-tertiary)" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {activeHub === 'papa' && (
          <section className="home-brief-section" aria-label="Ayat pilihan, pengingat bicara, dan misi dukungan Papa">
            <HomeDuaCard
              currentWeek={currentWeek}
              trimesterNumber={currentTrimesterNumber}
              role="papa"
              onOpenAll={(path) => navigate(path)}
            />

            <PapaTalkReminderCard
              currentWeek={currentWeek}
              todayStr={todayStr}
              babyLabel={babyLabel}
              onCelebration={showCelebration}
            />

            <HomePapaMissions
              trimesterNumber={currentTrimesterNumber}
              completedIds={todayPapaIds}
              onToggleMission={handleTogglePapaMission}
              mamaName={mamaName}
            />

            {/* Bacaan Siaga Papa */}
            <div className="home-articles-block">
              <div className="home-launcher__head">
                <h2 className="home-launcher__title">
                  <BookOpen size={17} aria-hidden="true" />
                  <span>Bacaan Siaga Papa</span>
                </h2>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => navigate('/articles?cat=ayah')}
                >
                  <span>Untuk Ayah</span>
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
              </div>
              <div className="home-articles-list">
                {papaArticles.map((art) => (
                  <button
                    key={art.id}
                    type="button"
                    className="home-article-card card"
                    onClick={() => navigate(`/articles?id=${art.id}`)}
                  >
                    <span className="home-article-card__body">
                      <span className="home-article-card__meta">
                        <span>{art.badge || 'Panduan Siaga'}</span>
                        <span className="home-article-card__time tabular-nums">
                          <Clock size={11} aria-hidden="true" />
                          {art.readMinutes} mnt
                        </span>
                      </span>
                      <strong className="home-article-card__title">{art.title}</strong>
                      <span className="home-article-card__summary">{art.summary}</span>
                    </span>
                    <ChevronRight size={16} color="var(--color-text-tertiary)" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>

            <div className="home-launcher__head">
              <h2 className="home-launcher__title">
                <ListChecks size={17} aria-hidden="true" />
                <span>Jadwal Kustom Papa · Mg {currentWeek}</span>
              </h2>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setRole('papa');
                  navigate('/checklist?add=1');
                }}
              >
                <Plus size={14} aria-hidden="true" />
                <span>Atur</span>
              </button>
            </div>

            {incompletePapaCustomThisWeek.length > 0 ? (
              <div className="home-checklist">
                {incompletePapaCustomThisWeek.slice(0, 2).map((item) => (
                  <ChecklistItem
                    key={item.id}
                    item={item}
                    isCompleted={item.completed}
                    onToggle={handleToggleChecklist}
                  />
                ))}
                {incompletePapaCustomThisWeek.length > 2 && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-full btn-sm"
                    onClick={() => {
                      setRole('papa');
                      navigate('/checklist');
                    }}
                  >
                    Lihat +{incompletePapaCustomThisWeek.length - 2} jadwal lainnya
                  </button>
                )}
              </div>
            ) : (
              <div className="home-compact-done card">
                <CalendarClock size={16} aria-hidden="true" />
                <span>
                  Belum ada jadwal kustom minggu ini. Atur jadwal USG, kontrol, atau jalan pagi bersama.
                </span>
              </div>
            )}
          </section>
        )}

        {activeHub === 'baby' && weekData && (
          <section className="home-brief-section" aria-label="Visualisasi perkembangan dan nama Si Kecil">
            <FetalWombVisualizer
              week={currentWeek}
              currentWeek={currentWeek}
              currentDay={pregnancyData.currentDay}
              weekData={weekData}
            />
            <HomeBabyNamesCard
              activePregnancyId={activePregnancyId}
              onOpenAll={() => navigate('/baby-names')}
            />
            {babyArticles.length > 0 && (
              <div className="home-articles-block">
                <div className="home-launcher__head">
                  <h2 className="home-launcher__title">
                    <BookOpen size={17} aria-hidden="true" />
                    <span>Bacaan untuk Si Kecil</span>
                  </h2>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => navigate('/articles?cat=bayi')}
                  >
                    <span>Untuk Bayi</span>
                    <ChevronRight size={15} aria-hidden="true" />
                  </button>
                </div>
                <div className="home-articles-list">
                  {babyArticles.map((art) => (
                    <button
                      key={art.id}
                      type="button"
                      className="home-article-card card"
                      onClick={() => navigate(`/articles?id=${art.id}`)}
                    >
                      <span className="home-article-card__body">
                        <span className="home-article-card__meta">
                          <span>{art.badge || 'Panduan Bayi'}</span>
                          <span className="home-article-card__time tabular-nums">
                            <Clock size={11} aria-hidden="true" />
                            {art.readMinutes} mnt
                          </span>
                        </span>
                        <strong className="home-article-card__title">{art.title}</strong>
                        <span className="home-article-card__summary">{art.summary}</span>
                      </span>
                      <ChevronRight size={16} color="var(--color-text-tertiary)" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

export default Home;
