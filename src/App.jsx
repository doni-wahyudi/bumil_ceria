import { useState, useEffect, useRef, useCallback, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import './index.css';
import './styles/themes.css';
import {
  isOnboardingDone,
  setOnboardingDone,
  getProfile,
  getPregnancies,
  getActivePregnancyId,
  switchActivePregnancy,
  createPregnancy,
  updatePregnancyMeta,
  deletePregnancy,
  fetchSupabaseToLocal,
} from './utils/storage';
import { getSession, onAuthStateChange, signOut } from './utils/supabaseClient';
import {
  getCurrentWeek,
  getCurrentDay,
  getTotalDaysElapsed,
  getExactProgressPercentage,
  formatWeekDay,
  getTrimester,
  getDaysRemaining,
  getProgressPercentage,
  calculateDueDate,
} from './utils/pregnancyCalc';
import Auth from './pages/Auth';
import ResetPassword from './pages/ResetPassword';
import Onboarding from './pages/Onboarding';
import Home from './pages/Home';
import BottomNav from './components/BottomNav';
import DesktopCompanionSidebar from './components/DesktopCompanionSidebar';
import MobileStickyHeader from './components/MobileStickyHeader';
import SupplementReminderToast from './components/SupplementReminderToast';
import AudioMiniPlayer from './components/AudioMiniPlayer';
import PWAInstallPrompt from './components/PWAInstallPrompt';
import FirstVisitThemeModal from './components/FirstVisitThemeModal';
import PwaStatusBanner from './components/PwaStatusBanner';
import SplashScreen from './components/SplashScreen';
import RouteSkeleton from './components/RouteSkeleton';
import AppBackground from './components/AppBackground';
const FeatureTutorialHost = lazy(() => import('./components/FeatureTutorial'));
import { audioSynth } from './utils/audioSynth';
import { hasExplicitThemePreference, initAppearance } from './utils/theme';
import { initFontScale } from './utils/fontScale';
import {
  GUEST_SESSION_KEY,
  isGuestModeAllowed,
  isActiveGuestSession,
} from './utils/guestMode';
import {
  fetchUserEntitlement,
  clearCachedEntitlement,
  getPendingVoucher,
  clearPendingVoucher,
  redeemVoucherCode,
} from './utils/subscription';
import TrialExpiredGate from './components/TrialExpiredGate';

import { AppContext } from './context/AppContext';

const Timeline = lazy(() => import('./pages/Timeline'));
const Checklist = lazy(() => import('./pages/Checklist'));
const Profile = lazy(() => import('./pages/Profile'));
const HospitalBag = lazy(() => import('./pages/HospitalBag'));
const DoctorNotes = lazy(() => import('./pages/DoctorNotes'));
const NutritionGuide = lazy(() => import('./pages/NutritionGuide'));
const PregnancyCalc = lazy(() => import('./pages/PregnancyCalc'));
const HospitalDirectory = lazy(() => import('./pages/HospitalDirectory'));
const LaborTools = lazy(() => import('./pages/LaborTools'));
const CostSimulator = lazy(() => import('./pages/CostSimulator'));
const IslamicCompanion = lazy(() => import('./pages/IslamicCompanion'));
const Supplements = lazy(() => import('./pages/Supplements'));
const SymptomTracker = lazy(() => import('./pages/SymptomTracker'));
const BirthPlan = lazy(() => import('./pages/BirthPlan'));
const PostpartumMode = lazy(() => import('./pages/PostpartumMode'));
const BabyNames = lazy(() => import('./pages/BabyNames'));
const Activities = lazy(() => import('./pages/Activities'));
const PrenatalYoga = lazy(() => import('./pages/PrenatalYoga'));
const SafetyChecker = lazy(() => import('./pages/SafetyChecker'));
const LabVaccines = lazy(() => import('./pages/LabVaccines'));
const CheckupPrep = lazy(() => import('./pages/CheckupPrep'));
const EmergencyReady = lazy(() => import('./pages/EmergencyReady'));
const NewbornShopping = lazy(() => import('./pages/NewbornShopping'));
const NewbornDocs = lazy(() => import('./pages/NewbornDocs'));
const MemoryAlbum = lazy(() => import('./pages/MemoryAlbum'));
const Articles = lazy(() => import('./pages/Articles'));
const Billing = lazy(() => import('./pages/Billing'));
const AudioRelaxationModal = lazy(() => import('./components/AudioRelaxationModal'));
const GlobalSearchModal = lazy(() => import('./components/GlobalSearchModal'));
const ThemeStudioModal = lazy(() => import('./components/ThemeStudioModal'));

const MAIN_ROUTES = ['/', '/timeline', '/articles', '/checklist', '/profile'];
// Routes that always remain open even if the 30-day free trial expires (safety, data export, billing)
const SAFE_EXPIRED_ROUTES = ['/', '/billing', '/profile', '/hospitals', '/emergency-ready'];

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : false
  );
  useEffect(() => {
    const mql = window.matchMedia('(min-width: 1024px)');
    const onChange = (e) => setIsDesktop(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);
  return isDesktop;
}

function AuthenticatedAppLayout({
  showAudioModal,
  setShowAudioModal,
  activeSound,
  setActiveSound,
  isPlayingAudio,
  handleSetModalPlaying,
  hasAudioSession,
  handleStopAudio,
  handleToggleMiniPlay,
  needsThemeChoice,
  splashVisible,
  entitlement,
}) {
  const location = useLocation();
  const isMainRoute = MAIN_ROUTES.includes(location.pathname);
  const isSoftLocked =
    entitlement?.access_state === 'expired' &&
    !SAFE_EXPIRED_ROUTES.includes(location.pathname);
  const isDesktop = useIsDesktop();
  const [showSearch, setShowSearch] = useState(false);
  const [showThemeStudio, setShowThemeStudio] = useState(false);

  // Global Ctrl+K / Cmd+K shortcut for quick search
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowSearch((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Enforce zero horizontal scroll and scroll to top on every page change
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    if (document.scrollingElement) {
      document.scrollingElement.scrollLeft = 0;
    }
  }, [location.pathname]);

  return (
    <div className="desktop-layout-wrapper">
      {isDesktop && (
        <DesktopCompanionSidebar
          onOpenAudio={() => setShowAudioModal(true)}
          onOpenSearch={() => setShowSearch(true)}
          onOpenThemeStudio={() => setShowThemeStudio(true)}
        />
      )}

      <div className={`app-container ${!isMainRoute ? 'app-container--subpage' : ''}`}>
        {!isDesktop && (
          <MobileStickyHeader
            onOpenAudio={() => setShowAudioModal(true)}
            onOpenSearch={() => setShowSearch(true)}
            onOpenThemeStudio={() => setShowThemeStudio(true)}
          />
        )}

        <PwaStatusBanner />

        <main id="main-content" className="app-main">
          {isSoftLocked ? (
            <TrialExpiredGate />
          ) : (
            <Suspense fallback={<RouteSkeleton />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/timeline" element={<Timeline />} />
                <Route path="/checklist" element={<Checklist />} />
                <Route path="/profile" element={<Profile />} />
                {/* Phase 2 Enhanced Feature Routes */}
                <Route path="/hospital-bag" element={<HospitalBag />} />
                <Route path="/doctor-notes" element={<DoctorNotes />} />
                <Route path="/usg-tracker" element={<DoctorNotes initialTab="usg" />} />
                <Route path="/maternal-vitals" element={<DoctorNotes initialTab="mother" />} />
                <Route path="/nutrition" element={<NutritionGuide />} />
                <Route path="/calculator" element={<PregnancyCalc />} />
                {/* Phase 3 Hospital Directory Route */}
                <Route path="/hospitals" element={<HospitalDirectory />} />
                {/* Phase 4 Kick Counter, Contraction Timer & Cost Simulator */}
                <Route path="/labor-tools" element={<LaborTools />} />
                <Route path="/cost-simulator" element={<CostSimulator />} />
                <Route path="/islamic-companion" element={<IslamicCompanion />} />
                <Route path="/supplements" element={<Supplements />} />
                <Route path="/symptom-tracker" element={<SymptomTracker />} />
                <Route path="/birth-plan" element={<BirthPlan />} />
                <Route path="/postpartum" element={<PostpartumMode />} />
                <Route path="/baby-names" element={<BabyNames />} />
                <Route path="/activities" element={<Activities />} />
                <Route path="/prenatal-yoga" element={<PrenatalYoga />} />
                <Route path="/safety-checker" element={<SafetyChecker />} />
                <Route path="/lab-vaccines" element={<LabVaccines />} />
                <Route path="/checkup-prep" element={<CheckupPrep />} />
                <Route path="/emergency-ready" element={<EmergencyReady />} />
                <Route path="/newborn-shopping" element={<NewbornShopping />} />
                <Route path="/newborn-docs" element={<NewbornDocs />} />
                <Route path="/memory-album" element={<MemoryAlbum />} />
                <Route path="/articles" element={<Articles />} />
                <Route path="/billing" element={<Billing />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          )}
        </main>

        {/* In-app Supplement Reminder Toast */}
        <SupplementReminderToast />

        {/* Bottom Navigation is displayed on mobile/tablet main tabs; desktop uses sidebar */}
        {isMainRoute && !isDesktop && <BottomNav />}

        {/* Persistent Mini Audio Player when audio session is active */}
        <AudioMiniPlayer
          isVisible={hasAudioSession && !showAudioModal}
          isPlaying={isPlayingAudio}
          activeSound={activeSound}
          onOpenModal={() => setShowAudioModal(true)}
          onStop={handleStopAudio}
          onTogglePlay={handleToggleMiniPlay}
          hasBottomNav={isMainRoute && !isDesktop}
        />

        <PWAInstallPrompt
          hasBottomNav={isMainRoute && !isDesktop}
          hasMiniPlayer={hasAudioSession && !showAudioModal}
        />
      </div>

      {showAudioModal && (
        <Suspense fallback={null}>
          <AudioRelaxationModal
            isOpen={showAudioModal}
            onClose={() => setShowAudioModal(false)}
            activeSound={activeSound}
            setActiveSound={setActiveSound}
            isPlaying={isPlayingAudio}
            setIsPlaying={handleSetModalPlaying}
          />
        </Suspense>
      )}

      {showSearch && (
        <Suspense fallback={null}>
          <GlobalSearchModal
            isOpen={showSearch}
            onClose={() => setShowSearch(false)}
          />
        </Suspense>
      )}

      {showThemeStudio && (
        <Suspense fallback={null}>
          <ThemeStudioModal
            isOpen={showThemeStudio}
            onClose={() => setShowThemeStudio(false)}
          />
        </Suspense>
      )}

      <Suspense fallback={null}>
        <FeatureTutorialHost
          pathname={location.pathname}
          suppressAutoOpen={needsThemeChoice || showAudioModal || showSearch || showThemeStudio || splashVisible}
        />
      </Suspense>
    </div>
  );
}

function App() {
  const [ready, setReady] = useState(false);
  const [syncingCloudProfile, setSyncingCloudProfile] = useState(false);
  const [session, setSession] = useState(null);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(() => {
    if (typeof window === 'undefined') return false;
    const h = window.location.hash || '';
    const s = window.location.search || '';
    return h.includes('type=recovery') || s.includes('type=recovery');
  });
  const [onboarded, setOnboarded] = useState(false);
  const [profile, setProfile] = useState(null);
  const [pregnancies, setPregnancies] = useState([]);
  const [activePregnancyId, setActivePregnancyId] = useState(() => getActivePregnancyId());
  const [role, setRoleState] = useState('mama'); // 'mama' | 'papa'
  const [activeHub, setActiveHubState] = useState(() => {
    try {
      const saved = sessionStorage.getItem('bumilceria_active_hub');
      if (saved === 'mama' || saved === 'papa' || saved === 'baby') return saved;
    } catch {
      // Ignore storage access restrictions
    }
    return 'mama';
  });

  const setRole = (nextRole) => {
    const normalized = nextRole === 'papa' ? 'papa' : 'mama';
    setRoleState(normalized);
    setActiveHubState(normalized);
    try {
      sessionStorage.setItem('bumilceria_active_hub', normalized);
    } catch {
      // Ignore storage access restrictions
    }
  };

  const setActiveHub = (nextHub) => {
    if (nextHub !== 'mama' && nextHub !== 'papa' && nextHub !== 'baby') return;
    setActiveHubState(nextHub);
    if (nextHub === 'mama' || nextHub === 'papa') {
      setRoleState(nextHub);
    }
    try {
      sessionStorage.setItem('bumilceria_active_hub', nextHub);
    } catch {
      // Ignore storage access restrictions
    }
  };
  const [showAudioModal, setShowAudioModal] = useState(false);
  const [activeSound, setActiveSound] = useState('heartbeat');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [hasAudioSession, setHasAudioSession] = useState(false);
  const [needsThemeChoice, setNeedsThemeChoice] = useState(() => !hasExplicitThemePreference());
  const [splashPhase, setSplashPhase] = useState(() => {
    try {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (reduced || sessionStorage.getItem('sahabat_bumil_splash_shown') === '1') {
        return 'done';
      }
    } catch {
      // Ignore storage access restrictions
    }
    return 'intro';
  });
  const mountTimeRef = useRef(0);
  const cloudFetchInFlightRef = useRef(null);

  useEffect(() => {
    mountTimeRef.current = Date.now();
  }, []);

  useEffect(() => {
    if (splashPhase !== 'intro' || !ready || syncingCloudProfile) return undefined;
    const elapsed = mountTimeRef.current ? Date.now() - mountTimeRef.current : 0;
    const remaining = Math.max(450, 2000 - elapsed);
    let fadeTimer = null;
    const exitTimer = window.setTimeout(() => {
      try {
        sessionStorage.setItem('sahabat_bumil_splash_shown', '1');
      } catch {
        // Ignore storage restrictions
      }
      setSplashPhase('exiting');
      fadeTimer = window.setTimeout(() => {
        setSplashPhase('done');
      }, 360);
    }, remaining);

    return () => {
      window.clearTimeout(exitTimer);
      if (fadeTimer) window.clearTimeout(fadeTimer);
    };
  }, [splashPhase, ready, syncingCloudProfile]);

  const handleSkipSplash = () => {
    if (!ready || syncingCloudProfile) return;
    try {
      sessionStorage.setItem('sahabat_bumil_splash_shown', '1');
    } catch {
      // Ignore storage restrictions
    }
    setSplashPhase('exiting');
    window.setTimeout(() => {
      setSplashPhase('done');
    }, 280);
  };

  const handleSetModalPlaying = (val) => {
    setIsPlayingAudio(val);
    setHasAudioSession(val);
  };

  const handleStopAudio = () => {
    audioSynth.stop();
    setIsPlayingAudio(false);
    setHasAudioSession(false);
  };

  const handleToggleMiniPlay = () => {
    if (isPlayingAudio) {
      audioSynth.stop();
      setIsPlayingAudio(false);
    } else {
      setIsPlayingAudio(true);
      setHasAudioSession(true);
      if (activeSound === 'heartbeat') audioSynth.playHeartbeat();
      else if (activeSound === 'waves') audioSynth.playWaves();
      else if (activeSound === 'rain') audioSynth.playRain();
      else if (activeSound === 'breathe') audioSynth.playTone(528, 1.2);
    }
  };

  const [entitlement, setEntitlement] = useState(null);
  const [entitlementLoading, setEntitlementLoading] = useState(false);

  const refreshEntitlement = useCallback(async (overrideSession) => {
    const targetSession = overrideSession !== undefined ? overrideSession : session;
    if (!targetSession) {
      setEntitlement(null);
      return null;
    }
    setEntitlementLoading(true);
    const next = await fetchUserEntitlement(targetSession);
    setEntitlement(next);
    setEntitlementLoading(false);
    return next;
  }, [session]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await Promise.resolve();
      if (cancelled) return;
      if (!session) {
        setEntitlement(null);
        return;
      }
      setEntitlementLoading(true);
      // If tester entered a voucher code during sign-up (same device or cross-device email confirm), auto-claim once authenticated
      if (!session.isGuest) {
        const pendingCode =
          getPendingVoucher() || session.user?.user_metadata?.invite_voucher || '';
        if (pendingCode) {
          await redeemVoucherCode(pendingCode);
          clearPendingVoucher();
        }
      }
      const next = await fetchUserEntitlement(session);
      if (!cancelled) {
        setEntitlement(next);
        setEntitlementLoading(false);
      }
    })();

    const onOnline = () => {
      if (session && !session.isGuest) {
        fetchUserEntitlement(session).then((next) => {
          if (!cancelled) setEntitlement(next);
        });
      }
    };
    window.addEventListener('online', onOnline);
    return () => {
      cancelled = true;
      window.removeEventListener('online', onOnline);
    };
  }, [session]);

  const handleLogout = async () => {
    handleStopAudio();
    localStorage.removeItem(GUEST_SESSION_KEY);
    clearCachedEntitlement();
    await signOut();
    setSession(null);
    setEntitlement(null);
    setOnboarded(false);
    setProfile(null);
  };

  const guestModeEnabled = isGuestModeAllowed();

  const handleGuestLogin = async () => {
    if (!isGuestModeAllowed()) return;
    localStorage.setItem(GUEST_SESSION_KEY, 'true');
    const guestSession = { isGuest: true, user: { id: 'guest_user', email: 'tamu@bumilceria.local' } };
    setSession(guestSession);
    const done = await isOnboardingDone();
    const [prof, pregList] = await Promise.all([getProfile(), getPregnancies()]);
    setOnboarded(done);
    setProfile(prof);
    setPregnancies(pregList);
    setActivePregnancyId(getActivePregnancyId());
  };

  useEffect(() => {
    // Initialize theme, custom background & reading font scale
    initAppearance();
    initFontScale();

    async function hydrateSessionState(activeSession) {
      let done = await isOnboardingDone();
      let [prof, pregList] = await Promise.all([getProfile(), getPregnancies()]);

      // Auto-restore from Supabase when logging in on a new device/browser without local profile
      if (activeSession && !activeSession.isGuest && (!done || !prof)) {
        setSyncingCloudProfile(true);
        try {
          if (!cloudFetchInFlightRef.current) {
            cloudFetchInFlightRef.current = fetchSupabaseToLocal().finally(() => {
              cloudFetchInFlightRef.current = null;
            });
          }
          const res = await cloudFetchInFlightRef.current;
          if (res?.success && res?.hasProfile) {
            await setOnboardingDone();
            done = true;
            [prof, pregList] = await Promise.all([getProfile(), getPregnancies()]);
          }
        } finally {
          setSyncingCloudProfile(false);
        }
      }

      setOnboarded(Boolean(done && prof));
      setProfile(prof);
      setPregnancies(pregList);
      setActivePregnancyId(getActivePregnancyId());
    }

    // Check initial session
    async function init() {
      const { data } = await getSession();
      const isGuest = isActiveGuestSession();
      const activeSession = data?.session || (isGuest ? { isGuest: true, user: { id: 'guest_user', email: 'tamu@bumilceria.local' } } : null);
      setSession(activeSession);

      if (activeSession) {
        await hydrateSessionState(activeSession);
      }

      setReady(true);
    }
    init();

    // Subscribe to auth state changes
    const unsubscribe = onAuthStateChange(async (event, newSession) => {
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
        if (newSession) {
          localStorage.removeItem(GUEST_SESSION_KEY);
          setSession(newSession);
        }
        return;
      }
      if (newSession) {
        localStorage.removeItem(GUEST_SESSION_KEY);
        setSession(newSession);
        await hydrateSessionState(newSession);
      } else {
        if (!isActiveGuestSession()) {
          setIsPasswordRecovery(false);
          setSession(null);
          setOnboarded(false);
          setProfile(null);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const refreshProfile = async () => {
    const [prof, pregList] = await Promise.all([getProfile(), getPregnancies()]);
    setProfile(prof);
    setPregnancies(pregList);
    setActivePregnancyId(getActivePregnancyId());
  };

  const switchPregnancy = async (pregnancyId) => {
    const prof = await switchActivePregnancy(pregnancyId);
    if (prof) {
      setActivePregnancyId(pregnancyId);
      setProfile(prof);
      setPregnancies(await getPregnancies());
    }
  };

  const addNewPregnancy = async (payload) => {
    const res = await createPregnancy(payload);
    setActivePregnancyId(res.id);
    setProfile(res.profile);
    setPregnancies(res.pregnancies);
    return res;
  };

  const updatePregnancy = async (pregnancyId, updates) => {
    const updatedList = await updatePregnancyMeta(pregnancyId, updates);
    setPregnancies(updatedList);
    await refreshProfile();
    return updatedList;
  };

  const removePregnancy = async (pregnancyId) => {
    const res = await deletePregnancy(pregnancyId);
    if (res.deleted) {
      setActivePregnancyId(res.activeId);
      setPregnancies(res.pregnancies);
      setProfile(await getProfile(res.activeId));
    }
    return res;
  };

  // Derived pregnancy data
  const pregnancyData = profile?.hpht
    ? (() => {
      const currentWeek = getCurrentWeek(profile.hpht);
      const currentDay = getCurrentDay(profile.hpht);
      const totalDaysElapsed = getTotalDaysElapsed(profile.hpht);
      const exactProgress = getExactProgressPercentage(profile.hpht);
      return {
        currentWeek,
        currentDay,
        totalDaysElapsed,
        exactProgress,
        weekDayLabel: formatWeekDay(currentWeek, currentDay),
        trimester: getTrimester(currentWeek),
        daysRemaining: getDaysRemaining(profile.hpht),
        progress: getProgressPercentage(currentWeek, currentDay),
        dueDate: calculateDueDate(profile.hpht),
      };
    })()
    : null;

  const isBooting = !ready || syncingCloudProfile;
  const splashVisible = isBooting || splashPhase !== 'done';
  const splashStatusText = syncingCloudProfile
    ? 'Memuat data kehamilan dari cloud...'
    : !ready
      ? 'Menyiapkan ruang kehamilan...'
      : 'Siap menemani hari ini';

  // Loading splash while initial session/profile hydrates
  if (isBooting) {
    return (
      <SplashScreen
        statusText={splashStatusText}
        exiting={false}
        canSkip={false}
      />
    );
  }

  const contextValue = {
    profile,
    setProfile,
    refreshProfile,
    pregnancies,
    activePregnancyId,
    switchPregnancy,
    addNewPregnancy,
    updatePregnancy,
    removePregnancy,
    role,
    setRole,
    activeHub,
    setActiveHub,
    pregnancyData,
    onboarded,
    setOnboarded,
    session,
    entitlement,
    entitlementLoading,
    refreshEntitlement,
    handleLogout,
    openAudioModal: () => setShowAudioModal(true),
    closeAudioModal: () => setShowAudioModal(false),
    activeSound,
    setActiveSound,
    isPlayingAudio,
    setIsPlayingAudio,
    stopAudio: handleStopAudio,
  };

  const handlePasswordResetDone = () => {
    setIsPasswordRecovery(false);
    if (typeof window !== 'undefined' && (window.location.hash || window.location.search)) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  };

  const handlePasswordResetCancel = async () => {
    setIsPasswordRecovery(false);
    if (typeof window !== 'undefined' && (window.location.hash || window.location.search)) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    await handleLogout();
  };

  return (
    <BrowserRouter basename="/bumil_ceria">
      <AppContext.Provider value={contextValue}>
        <AppBackground />
        {isPasswordRecovery && session ? (
          <ResetPassword
            email={session?.user?.email || ''}
            onDone={handlePasswordResetDone}
            onCancel={handlePasswordResetCancel}
          />
        ) : !session ? (
          <Routes>
            <Route
              path="/signup"
              element={<Auth initialTab="register" onGuestLogin={guestModeEnabled ? handleGuestLogin : undefined} />}
            />
            <Route
              path="/login"
              element={<Auth initialTab="login" onGuestLogin={guestModeEnabled ? handleGuestLogin : undefined} />}
            />
            <Route
              path="*"
              element={<Auth initialTab="login" onGuestLogin={guestModeEnabled ? handleGuestLogin : undefined} />}
            />
          </Routes>
        ) : !onboarded ? (
          <div className="app-container">
            <main id="main-content" className="app-main">
              <Routes>
                <Route path="*" element={<Onboarding />} />
              </Routes>
            </main>
          </div>
        ) : (
          <AuthenticatedAppLayout
            key={activePregnancyId}
            showAudioModal={showAudioModal}
            setShowAudioModal={setShowAudioModal}
            activeSound={activeSound}
            setActiveSound={setActiveSound}
            isPlayingAudio={isPlayingAudio}
            handleSetModalPlaying={handleSetModalPlaying}
            hasAudioSession={hasAudioSession}
            handleStopAudio={handleStopAudio}
            handleToggleMiniPlay={handleToggleMiniPlay}
            needsThemeChoice={needsThemeChoice}
            splashVisible={splashVisible}
            entitlement={entitlement}
          />
        )}
        {needsThemeChoice && !splashVisible && (
          <FirstVisitThemeModal onComplete={() => setNeedsThemeChoice(false)} />
        )}
        {splashVisible && (
          <SplashScreen
            statusText={splashStatusText}
            exiting={splashPhase === 'exiting'}
            canSkip={!isBooting}
            onSkip={handleSkipSplash}
          />
        )}
      </AppContext.Provider>
    </BrowserRouter>
  );
}

export default App;
