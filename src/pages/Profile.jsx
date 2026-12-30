import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { FONT_SCALE_OPTIONS, getStoredFontScale, applyFontScale } from '../utils/fontScale';
import {
  THEME_OPTIONS,
  BACKGROUND_OPTIONS,
  THEME_CHANGE_EVENT,
  getStoredTheme,
  getStoredBackground,
  resolveEffectiveTheme,
} from '../utils/theme';
import ThemeStudioPanel from '../components/ThemeStudioPanel';
import {
  CLOUD_SYNC_STATE_EVENT,
  getAutoSyncState,
  setAutoSyncEnabled,
} from '../utils/cloudAutoSync';
import { usePwaInstall } from '../utils/pwaInstall';
import {
  updateProfile,
  resetAllData,
  syncLocalToSupabase,
  fetchSupabaseToLocal,
  getCloudSyncSummary,
  getLocalCloudSyncMeta,
} from '../utils/storage';
import { isSupabaseConfigured } from '../utils/supabaseClient';
import {
  printMedicalSummary,
  exportDataToJSON,
  importDataFromJSON,
} from '../utils/exportData';
import {
  formatDateID,
  calculateDueDate,
  formatLocalYMD,
  DATE_SOURCE_LABELS,
} from '../utils/pregnancyCalc';
import { calculateBMI } from '../utils/bmiTracker';
import DueDateMethodInput from '../components/DueDateMethodInput';
import {
  getRoleAvatarSrc,
  hasCustomRoleAvatar,
  compressAvatarFile,
} from '../utils/profileAvatars';
import {
  AI_PROVIDER_PRESETS,
  getAIConfig,
  saveAIConfig,
  clearAIConfig,
  hasAIConfig,
  testAIConnection,
} from '../utils/aiUsgAnalyzer';
import {
  Save,
  RotateCcw,
  Hospital,
  User,
  Baby,
  Shield,
  Scale,
  ChevronRight,
  ChevronDown,
  Crown,
  Palette,
  Printer,
  Download,
  Upload,
  Building2,
  LogOut,
  Cloud,
  Check,
  AlertCircle,
  Calendar,
  Target,
  Clock,
  ClipboardCheck,
  Stethoscope,
  Sparkles,
  Eye,
  EyeOff,
  Trash2,
  Plus,
  Smartphone,
  RefreshCw,
  Camera,
} from 'lucide-react';
import { getPlanDisplayName, TRIAL_DURATION_DAYS } from '../data/subscriptionPlans';
import './Profile.css';

const insuranceLabels = {
  bpjs: 'BPJS Kesehatan',
  asuransi_kerja: 'Asuransi dari Kantor',
  mandiri: 'Bayar Mandiri',
};

function formatSyncDateTime(isoStr) {
  if (!isoStr) return 'Belum pernah';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return 'Belum pernah';
  const datePart = d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const timePart = d.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const diffMin = Math.floor((Date.now() - d.getTime()) / 60000);
  let rel = '';
  if (diffMin < 1) rel = 'baru saja';
  else if (diffMin < 60) rel = `${diffMin} mnt lalu`;
  else if (diffMin < 1440) rel = `${Math.floor(diffMin / 60)} jam lalu`;
  else rel = `${Math.floor(diffMin / 1440)} hari lalu`;
  return `${datePart}, ${timePart} (${rel})`;
}

function Profile() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    profile,
    refreshProfile,
    pregnancies,
    activePregnancyId,
    switchPregnancy,
    addNewPregnancy,
    updatePregnancy,
    removePregnancy,
    pregnancyData,
    handleLogout,
    session,
    entitlement,
  } = useApp();
  const openNamesFromQuery = searchParams.get('edit') === 'names';
  const [editing, setEditing] = useState(() => (openNamesFromQuery ? 'names' : null));
  const [form, setForm] = useState(() =>
    openNamesFromQuery && profile
      ? {
          mamaName: profile.mamaName || '',
          papaName: profile.papaName || '',
          babyNickname: profile.babyNickname || '',
        }
      : {}
  );
  const [showReset, setShowReset] = useState(false);
  const [saved, setSaved] = useState(false);
  const [cloudStatus, setCloudStatus] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [cloudSummary, setCloudSummary] = useState(() => ({
    ok: false,
    hasCloudData: false,
    localMeta: getLocalCloudSyncMeta(),
  }));
  const [isCheckingCloud, setIsCheckingCloud] = useState(false);

  const [showAddPreg, setShowAddPreg] = useState(false);
  const [newPregForm, setNewPregForm] = useState({
    childNumber: 2,
    babyNickname: '',
    hpht: formatLocalYMD(new Date()),
    hphtSource: 'hpht',
  });
  const [editingPregId, setEditingPregId] = useState(null);
  const [pregEditForm, setPregEditForm] = useState({});

  const [aiForm, setAiForm] = useState(() => getAIConfig());
  const [showAiKey, setShowAiKey] = useState(false);
  const [aiTestStatus, setAiTestStatus] = useState(null);
  const [isTestingAi, setIsTestingAi] = useState(false);
  const [aiSavedReady, setAiSavedReady] = useState(() => hasAIConfig());

  const [fontScale, setFontScale] = useState(() => getStoredFontScale());
  const [themeExpanded, setThemeExpanded] = useState(false);
  const [activeThemeId, setActiveThemeId] = useState(() => resolveEffectiveTheme(getStoredTheme()));
  const [activeBgId, setActiveBgId] = useState(() => getStoredBackground());
  const [autoSyncState, setAutoSyncState] = useState(() => getAutoSyncState());
  const pwa = usePwaInstall();
  const [pwaNotice, setPwaNotice] = useState('');
  const [avatarError, setAvatarError] = useState('');
  const [avatarBusyId, setAvatarBusyId] = useState(null);

  useEffect(() => {
    const syncTheme = () => {
      setActiveThemeId(resolveEffectiveTheme(getStoredTheme()));
      setActiveBgId(getStoredBackground());
    };
    window.addEventListener(THEME_CHANGE_EVENT, syncTheme);
    return () => window.removeEventListener(THEME_CHANGE_EVENT, syncTheme);
  }, []);

  useEffect(() => {
    const onAutoSyncChange = (e) => {
      setAutoSyncState(e?.detail || getAutoSyncState());
    };
    window.addEventListener(CLOUD_SYNC_STATE_EVENT, onAutoSyncChange);
    return () => {
      window.removeEventListener(CLOUD_SYNC_STATE_EVENT, onAutoSyncChange);
    };
  }, []);

  useEffect(() => {
    if (!openNamesFromQuery) return;
    const el = document.getElementById('profile-names-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    const next = new URLSearchParams(searchParams);
    next.delete('edit');
    setSearchParams(next, { replace: true });
  }, [openNamesFromQuery, searchParams, setSearchParams]);

  const isGuestSession = !!session?.isGuest;
  const canCloudSync = isSupabaseConfigured && !isGuestSession;

  const refreshCloudSummary = async () => {
    if (!canCloudSync) return;
    setIsCheckingCloud(true);
    const summary = await getCloudSyncSummary();
    setCloudSummary(summary);
    setIsCheckingCloud(false);
  };

  useEffect(() => {
    if (!canCloudSync) return;
    let cancelled = false;
    (async () => {
      await Promise.resolve();
      if (cancelled) return;
      setIsCheckingCloud(true);
      const summary = await getCloudSyncSummary();
      if (!cancelled) {
        setCloudSummary(summary);
        setIsCheckingCloud(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [canCloudSync, session?.user?.id]);

  const handleInstallPwa = async () => {
    if (pwa.canPromptNative) {
      const { outcome } = await pwa.triggerInstall();
      if (outcome === 'accepted') {
        setPwaNotice('Alhamdulillah, Sahabat Bumil sedang dipasang di perangkat Mama!');
      }
      return;
    }
    if (pwa.isIOS) {
      setPwaNotice('Di Safari iPhone/iPad: ketuk tombol Bagikan (Share) di bawah layar, lalu pilih "Tambahkan ke Layar Utama".');
      return;
    }
    setPwaNotice('Di browser HP/desktop: ketuk ikon menu browser (⋮) atau ikon pasang di address bar, lalu pilih "Pasang Aplikasi / Tambahkan ke Layar Utama".');
  };

  if (!profile) return null;

  const startEdit = (section) => {
    if (editing === section) {
      setEditing(null);
      return;
    }
    setEditing(section);
    setSaved(false);
    if (section === 'names') {
      setForm({
        mamaName: profile.mamaName || '',
        papaName: profile.papaName || '',
        babyNickname: profile.babyNickname || '',
      });
    } else if (section === 'hpht') {
      setForm({
        hpht: profile.hpht,
        hphtSource: profile.hphtSource || profile.clinicalContext?.dateSource || 'hpht',
      });
    } else if (section === 'hospital') {
      setForm({
        hospitalName: profile.hospitalName || '',
        hospitalAddress: profile.hospitalAddress || '',
        doctorName: profile.doctorName || '',
      });
    } else if (section === 'insurance') {
      setForm({ insuranceType: profile.insuranceType });
    } else if (section === 'bodyStats') {
      setForm({
        heightCm: profile.heightCm || '',
        prePregnancyWeight: profile.prePregnancyWeight || '',
      });
    } else if (section === 'p4k') {
      const p4k = profile.p4k || {};
      setForm({
        papaWhatsapp: profile.papaWhatsapp || '',
        bloodType: p4k.bloodType || '',
        rhesus: p4k.rhesus || '',
        donor1Name: p4k.donor1Name || '',
        donor1Phone: p4k.donor1Phone || '',
        donor2Name: p4k.donor2Name || '',
        donor2Phone: p4k.donor2Phone || '',
        transport: p4k.transport || '',
        backupHospital: p4k.backupHospital || '',
        companion: p4k.companion || profile.papaName || '',
        imdPreference: p4k.imdPreference ?? true,
        roomingInPreference: p4k.roomingInPreference ?? true,
      });
    } else if (section === 'clinicalContext') {
      const ctx = profile.clinicalContext || {};
      setForm({
        pregnancyType: ctx.pregnancyType || 'singleton',
        cycleRegularity: ctx.cycleRegularity || 'regular',
        parity: ctx.parity || 'first',
        prevBirthWeight: ctx.prevBirthWeight || 'normal',
        gdmStatus: ctx.gdmStatus || 'none',
      });
    } else if (section === 'aiConfig') {
      setAiForm(getAIConfig());
      setAiTestStatus(null);
    }
  };

  const handleSave = async () => {
    if (editing === 'p4k') {
      await updateProfile({
        papaWhatsapp: form.papaWhatsapp || '',
        p4k: {
          bloodType: form.bloodType || '',
          rhesus: form.rhesus || '',
          donor1Name: form.donor1Name || '',
          donor1Phone: form.donor1Phone || '',
          donor2Name: form.donor2Name || '',
          donor2Phone: form.donor2Phone || '',
          transport: form.transport || '',
          backupHospital: form.backupHospital || '',
          companion: form.companion || '',
          imdPreference: Boolean(form.imdPreference),
          roomingInPreference: Boolean(form.roomingInPreference),
        },
      });
    } else if (editing === 'clinicalContext') {
      await updateProfile({
        clinicalContext: {
          pregnancyType: form.pregnancyType || 'singleton',
          cycleRegularity: form.cycleRegularity || 'regular',
          parity: form.parity || 'first',
          prevBirthWeight: form.parity === 'multipara' ? (form.prevBirthWeight || 'normal') : 'normal',
          gdmStatus: form.gdmStatus || 'none',
        },
      });
    } else if (editing === 'hpht') {
      if (!form.hpht) return;
      await updateProfile({
        hpht: form.hpht,
        hphtSource: form.hphtSource || 'hpht',
        clinicalContext: {
          ...(profile.clinicalContext || {}),
          dateSource: form.hphtSource || 'hpht',
        },
      });
    } else if (editing === 'names') {
      await updateProfile({
        mamaName: (form.mamaName || '').trim() || profile.mamaName || 'Mama',
        papaName: (form.papaName || '').trim() || profile.papaName || 'Papa',
        babyNickname: (form.babyNickname || '').trim(),
      });
    } else {
      await updateProfile(form);
    }
    await refreshProfile();
    setEditing(null);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleSaveAiConfig = () => {
    const savedCfg = saveAIConfig(aiForm);
    setAiForm(savedCfg);
    setAiSavedReady(hasAIConfig(savedCfg));
    setEditing(null);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleTestAiConfig = async () => {
    setIsTestingAi(true);
    setAiTestStatus(null);
    const res = await testAIConnection(aiForm);
    setAiTestStatus(res);
    setIsTestingAi(false);
    if (res.ok) {
      const savedCfg = saveAIConfig(aiForm);
      setAiForm(savedCfg);
      setAiSavedReady(hasAIConfig(savedCfg));
    }
  };

  const handleClearAiConfig = () => {
    clearAIConfig();
    const reset = getAIConfig();
    setAiForm(reset);
    setAiSavedReady(false);
    setAiTestStatus({ ok: true, message: 'API Key dihapus dari perangkat ini.' });
  };

  const handleCreatePregnancy = async (e) => {
    e.preventDefault();
    if (!newPregForm.hpht) return;
    await addNewPregnancy({
      childNumber: newPregForm.childNumber,
      babyNickname: newPregForm.babyNickname,
      hpht: newPregForm.hpht,
      hphtSource: newPregForm.hphtSource || 'hpht',
    });
    setShowAddPreg(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleSavePregMeta = async (e) => {
    e.preventDefault();
    if (!editingPregId) return;
    await updatePregnancy(editingPregId, pregEditForm);
    setEditingPregId(null);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleAvatarChange = async (roleId, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setAvatarError('');
    setAvatarBusyId(roleId);
    try {
      const dataUrl = await compressAvatarFile(file, 256);
      await updateProfile({
        avatars: {
          ...(profile.avatars || {}),
          [roleId]: dataUrl,
        },
      });
      await refreshProfile();
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setAvatarError(err?.message || 'Gagal mengganti foto profil.');
    } finally {
      setAvatarBusyId(null);
    }
  };

  const handleAvatarReset = async (roleId) => {
    setAvatarError('');
    const nextAvatars = { ...(profile.avatars || {}) };
    delete nextAvatars[roleId];
    await updateProfile({ avatars: nextAvatars });
    await refreshProfile();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleReset = async () => {
    await resetAllData();
    await handleLogout();
    window.location.reload();
  };

  const handleSyncToCloud = async () => {
    setIsSyncing(true);
    const res = await syncLocalToSupabase();
    setIsSyncing(false);
    setCloudStatus({
      type: res.success ? 'success' : 'error',
      message: res.message,
    });
    if (res.success) {
      await refreshCloudSummary();
    }
  };

  const handleFetchFromCloud = async () => {
    setIsSyncing(true);
    const res = await fetchSupabaseToLocal();
    setIsSyncing(false);
    if (res.success) {
      await refreshProfile();
      await refreshCloudSummary();
    }
    setCloudStatus({
      type: res.success ? 'success' : 'error',
      message: res.message,
    });
  };

  const handleFileImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await importDataFromJSON(file);
    if (res.success) {
      await refreshProfile();
      setCloudStatus({ type: 'success', message: res.message });
      setTimeout(() => window.location.reload(), 800);
    } else {
      setCloudStatus({ type: 'error', message: res.message });
    }
  };

  return (
    <div className="page-content profile-page" id="profile-page">
      <header className="profile-header animate-fade-in-up">
        <h1>Profil &amp; Pengaturan</h1>
      </header>

      {saved && (
        <div className="profile-saved animate-scale-in" role="status">
          Perubahan tersimpan
        </div>
      )}

      {/* Subscription & 30-Day Trial Status Card */}
      <button
        type="button"
        className="profile-hosp-btn card animate-fade-in-up"
        style={{ animationDelay: '25ms', marginBottom: 'var(--space-4)' }}
        onClick={() => navigate('/billing')}
      >
        <div className="profile-hosp-btn__left">
          <div className="profile-hosp-icon">
            <Crown size={20} color="var(--color-primary)" aria-hidden="true" />
          </div>
          <div>
            <h2>{getPlanDisplayName(entitlement?.plan_code, entitlement?.access_state)}</h2>
            <p className="text-secondary text-xs">
              {entitlement?.access_state === 'lifetime'
                ? 'Aktif selamanya · Multi-kehamilan & semua fitur terbuka'
                : entitlement?.access_state === 'active'
                  ? `Aktif · Sisa ${entitlement?.days_left ?? 0} hari · Ketuk untuk detail atau upgrade Seumur Hidup`
                  : entitlement?.access_state === 'expired'
                    ? 'Uji coba 30 hari selesai · Aktifkan mulai Rp 59.000 via Midtrans'
                    : `Sisa ${entitlement?.days_left ?? TRIAL_DURATION_DAYS} hari gratis · Rp 59rb (1 Kehamilan) / Rp 99rb (Seumur Hidup)`}
            </p>
          </div>
        </div>
        <ChevronRight size={18} color="var(--color-text-tertiary)" aria-hidden="true" />
      </button>

      {/* Pregnancy summary card */}
      <section className="profile-summary card animate-fade-in-up" style={{ animationDelay: '40ms' }} aria-label="Ringkasan usia kehamilan">
        <div className="profile-summary__row">
          <Sparkles size={18} color="var(--color-secondary-dark)" aria-hidden="true" />
          <span>Kehamilan Aktif</span>
          <strong>
            Anak ke-{profile.childNumber || 1}
            {profile.babyNickname ? ` (${profile.babyNickname})` : ''}
          </strong>
        </div>
        <div className="profile-summary__row">
          <Baby size={18} color="var(--color-primary)" aria-hidden="true" />
          <span>Usia Kehamilan</span>
          <strong className="tabular-nums">
            Minggu {pregnancyData?.currentWeek || '-'}, Hari ke-{pregnancyData?.currentDay ?? 0}
          </strong>
        </div>
        <div className="profile-summary__row">
          <Target size={18} color="var(--color-primary-dark)" aria-hidden="true" />
          <span>Progres Hari</span>
          <strong className="tabular-nums">
            Hari ke-{pregnancyData?.totalDaysElapsed ?? 0} / 280 ({pregnancyData?.exactProgress ?? pregnancyData?.progress ?? 0}%)
          </strong>
        </div>
        <div className="profile-summary__row">
          <Calendar size={18} color="var(--color-secondary-dark)" aria-hidden="true" />
          <span>HPHT</span>
          <strong className="tabular-nums">{formatDateID(profile.hpht)}</strong>
        </div>
        <div className="profile-summary__row">
          <Target size={18} color="var(--color-accent-dark)" aria-hidden="true" />
          <span>HPL (Perkiraan Lahir)</span>
          <strong className="tabular-nums">{formatDateID(calculateDueDate(profile.hpht))}</strong>
        </div>
        <div className="profile-summary__row">
          <Clock size={18} color="var(--color-papa)" aria-hidden="true" />
          <span>Sisa Hari</span>
          <strong className="tabular-nums">{pregnancyData?.daysRemaining ?? '-'} hari</strong>
        </div>
      </section>

      {/* Family Role Avatars Card */}
      <section
        className="profile-avatars-card card animate-fade-in-up"
        style={{ animationDelay: '55ms' }}
        aria-label="Foto profil Mama, Papa, dan Si Kecil"
      >
        <div className="profile-avatars-head">
          <div>
            <span className="eyebrow">Foto Profil Keluarga</span>
            <p className="text-xs text-secondary" style={{ marginTop: 2 }}>
              Ganti foto Mama, Papa, atau Si Kecil (USG/foto). Dikompres otomatis &amp; tersimpan privat di perangkat ini.
            </p>
          </div>
        </div>
        {avatarError && (
          <p className="profile-avatars-error" role="alert">
            {avatarError}
          </p>
        )}
        <div className="profile-avatars-grid">
          {[
            { id: 'mama', label: profile.mamaName || 'Mama', roleText: 'Mama' },
            { id: 'papa', label: profile.papaName || 'Papa', roleText: 'Papa' },
            { id: 'baby', label: profile.babyNickname || 'Si Kecil', roleText: 'Si Kecil' },
          ].map((member) => {
            const custom = hasCustomRoleAvatar(profile, member.id);
            const isBusy = avatarBusyId === member.id;
            return (
              <div key={member.id} className={`profile-avatar-tile profile-avatar-tile--${member.id}`}>
                <div className="profile-avatar-ring">
                  <img
                    src={getRoleAvatarSrc(profile, member.id)}
                    alt={`Foto profil ${member.label}`}
                    width={68}
                    height={68}
                    className="profile-avatar-img"
                  />
                </div>
                <strong className="profile-avatar-name">{member.label}</strong>
                <span className="profile-avatar-role">{member.roleText}</span>
                <label
                  htmlFor={`profile-avatar-input-${member.id}`}
                  className="btn btn-secondary btn-sm profile-avatar-btn"
                >
                  <Camera size={13} aria-hidden="true" />
                  <span>{isBusy ? 'Memproses...' : 'Ubah'}</span>
                </label>
                <input
                  id={`profile-avatar-input-${member.id}`}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  disabled={isBusy}
                  onChange={(e) => handleAvatarChange(member.id, e)}
                />
                {custom && (
                  <button
                    type="button"
                    className="profile-avatar-reset"
                    onClick={() => handleAvatarReset(member.id)}
                    aria-label={`Kembalikan ilustrasi bawaan untuk ${member.roleText}`}
                  >
                    <RotateCcw size={12} aria-hidden="true" />
                    <span>Bawaan</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Multi-Pregnancy & Child Order Card */}
      <section className="profile-preg-card card animate-fade-in-up" style={{ animationDelay: '50ms' }} aria-label="Kelola kehamilan anak ke-1, 2, 3">
        <div className="profile-preg-head">
          <div>
            <h2 className="eyebrow">Kehamilan &amp; Anak (Ke-1, 2, 3...)</h2>
            <p className="text-xs text-secondary">
              Simpan data terpisah untuk tiap anak: riwayat USG, checklist, target Islami, &amp; catatan bumil.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm profile-preg-add-btn"
            onClick={() => {
              setNewPregForm({
                childNumber: (pregnancies?.length || 1) + 1,
                babyNickname: '',
                hpht: formatLocalYMD(new Date()),
                hphtSource: 'hpht',
              });
              setShowAddPreg((prev) => !prev);
            }}
            aria-expanded={showAddPreg}
          >
            <Plus size={15} aria-hidden="true" />
            <span>{showAddPreg ? 'Tutup' : 'Tambah Anak'}</span>
          </button>
        </div>

        {showAddPreg && (
          <form className="profile-preg-form animate-fade-in-up" onSubmit={handleCreatePregnancy}>
            <div className="profile-p4k-row">
              <div className="input-group">
                <label htmlFor="new-preg-child-num">Anak ke-</label>
                <input
                  id="new-preg-child-num"
                  type="number"
                  min="1"
                  max="15"
                  className="input-field tabular-nums"
                  value={newPregForm.childNumber}
                  onChange={(e) =>
                    setNewPregForm((f) => ({ ...f, childNumber: parseInt(e.target.value, 10) || 1 }))
                  }
                  required
                />
              </div>
              <div className="input-group">
                <label htmlFor="new-preg-nickname">Nama Panggilan (opsional)</label>
                <input
                  id="new-preg-nickname"
                  type="text"
                  className="input-field"
                  placeholder="cth: Adek"
                  value={newPregForm.babyNickname}
                  onChange={(e) => setNewPregForm((f) => ({ ...f, babyNickname: e.target.value }))}
                />
              </div>
            </div>
            <DueDateMethodInput
              value={newPregForm.hpht}
              source={newPregForm.hphtSource}
              idPrefix="new-preg-ddm"
              onChange={(nextHpht, nextSource) =>
                setNewPregForm((f) => ({ ...f, hpht: nextHpht, hphtSource: nextSource }))
              }
            />
            <button type="submit" className="btn btn-primary btn-full" disabled={!newPregForm.hpht}>
              <Save size={15} aria-hidden="true" />
              <span>Simpan &amp; Beralih ke Anak ke-{newPregForm.childNumber}</span>
            </button>
          </form>
        )}

        <div className="profile-preg-list">
          {(pregnancies && pregnancies.length > 0
            ? pregnancies
            : [{ id: activePregnancyId, childNumber: profile.childNumber || 1, babyNickname: profile.babyNickname || '', hpht: profile.hpht, status: 'active' }]
          ).map((p) => {
            const isActive = p.id === activePregnancyId;
            const isEditingThis = editingPregId === p.id;
            return (
              <div key={p.id} className={`profile-preg-item ${isActive ? 'profile-preg-item--active' : ''}`}>
                <div className="profile-preg-item-top">
                  <div className="profile-preg-item-info">
                    <strong>
                      Anak ke-{p.childNumber || 1}
                      {p.babyNickname ? ` · ${p.babyNickname}` : ''}
                    </strong>
                    <span className="tabular-nums">
                      HPHT {p.hpht ? formatDateID(p.hpht) : '-'} ·{' '}
                      {p.status === 'born'
                        ? `Sudah Lahir${p.birthWeightGrams ? ` (${p.birthWeightGrams} g)` : ''}`
                        : 'Sedang Berlangsung'}
                    </span>
                  </div>
                  <div className="profile-preg-item-actions">
                    {isActive ? (
                      <span className="profile-preg-active-pill">Aktif</span>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm profile-preg-btn"
                        onClick={() => switchPregnancy(p.id)}
                      >
                        Pilih
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm profile-preg-btn"
                      onClick={() => {
                        if (isEditingThis) {
                          setEditingPregId(null);
                        } else {
                          setEditingPregId(p.id);
                          setPregEditForm({
                            childNumber: p.childNumber || 1,
                            babyNickname: p.babyNickname || '',
                            status: p.status || 'active',
                            birthDate: p.birthDate || '',
                            birthWeightGrams: p.birthWeightGrams || '',
                          });
                        }
                      }}
                    >
                      {isEditingThis ? 'Batal' : 'Ubah'}
                    </button>
                    {pregnancies.length > 1 && (
                      <button
                        type="button"
                        className="profile-preg-del-btn"
                        onClick={() => {
                          if (window.confirm(`Hapus data kehamilan Anak ke-${p.childNumber || 1}?`)) {
                            removePregnancy(p.id);
                          }
                        }}
                        aria-label={`Hapus data Anak ke-${p.childNumber || 1}`}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {isEditingThis && (
                  <form className="profile-preg-edit-form animate-fade-in-up" onSubmit={handleSavePregMeta}>
                    <div className="profile-p4k-row">
                      <div className="input-group">
                        <label htmlFor={`preg-num-${p.id}`}>Anak ke-</label>
                        <input
                          id={`preg-num-${p.id}`}
                          type="number"
                          min="1"
                          max="15"
                          className="input-field tabular-nums"
                          value={pregEditForm.childNumber}
                          onChange={(e) =>
                            setPregEditForm((f) => ({ ...f, childNumber: parseInt(e.target.value, 10) || 1 }))
                          }
                        />
                      </div>
                      <div className="input-group">
                        <label htmlFor={`preg-nick-${p.id}`}>Nama Panggilan Anak (opsional)</label>
                        <input
                          id={`preg-nick-${p.id}`}
                          type="text"
                          className="input-field"
                          placeholder="cth: Adek / Rayyan"
                          value={pregEditForm.babyNickname}
                          onChange={(e) => setPregEditForm((f) => ({ ...f, babyNickname: e.target.value }))}
                        />
                      </div>
                    </div>
                    <div className="input-group">
                      <label htmlFor={`preg-status-${p.id}`}>Status Kehamilan</label>
                      <select
                        id={`preg-status-${p.id}`}
                        className="input-field"
                        value={pregEditForm.status}
                        onChange={(e) => setPregEditForm((f) => ({ ...f, status: e.target.value }))}
                      >
                        <option value="active">Sedang Berlangsung</option>
                        <option value="born">Sudah Lahir (Arsip Kenangan)</option>
                      </select>
                    </div>
                    {pregEditForm.status === 'born' && (
                      <div className="profile-p4k-row">
                        <div className="input-group">
                          <label htmlFor={`preg-bdate-${p.id}`}>Tanggal Lahir</label>
                          <input
                            id={`preg-bdate-${p.id}`}
                            type="date"
                            className="input-field"
                            value={pregEditForm.birthDate}
                            onChange={(e) => setPregEditForm((f) => ({ ...f, birthDate: e.target.value }))}
                          />
                        </div>
                        <div className="input-group">
                          <label htmlFor={`preg-bw-${p.id}`}>Berat Lahir (gram)</label>
                          <input
                            id={`preg-bw-${p.id}`}
                            type="number"
                            className="input-field tabular-nums"
                            placeholder="cth: 3200"
                            value={pregEditForm.birthWeightGrams}
                            onChange={(e) => setPregEditForm((f) => ({ ...f, birthWeightGrams: e.target.value }))}
                          />
                        </div>
                      </div>
                    )}
                    <button type="submit" className="btn btn-primary btn-sm">
                      <Save size={14} aria-hidden="true" />
                      <span>Simpan Info Anak</span>
                    </button>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Action: Hospital & Provider Directory */}
      <button
        type="button"
        className="profile-hosp-btn card animate-fade-in-up"
        style={{ animationDelay: '60ms' }}
        onClick={() => navigate('/hospitals')}
      >
        <div className="profile-hosp-btn__left">
          <div className="profile-hosp-icon">
            <Building2 size={20} color="var(--color-primary)" aria-hidden="true" />
          </div>
          <div>
            <h2>Faskes, RS &amp; Dokter Pilihan</h2>
            <p className="text-secondary text-xs">Simpan kontak RS/Bidan/Sp.OG daerahmu &amp; direktori IGD 24 jam</p>
          </div>
        </div>
        <ChevronRight size={18} color="var(--color-text-tertiary)" aria-hidden="true" />
      </button>

      {/* Theme & Custom Background Studio (Collapsed by default) */}
      <section className="profile-theme-card card animate-fade-in-up" style={{ animationDelay: '80ms' }} aria-label="Pengaturan tema dan latar belakang">
        {(() => {
          const themeObj = THEME_OPTIONS.find((t) => t.id === activeThemeId) || THEME_OPTIONS[0];
          const bgObj = BACKGROUND_OPTIONS.find((b) => b.id === activeBgId) || BACKGROUND_OPTIONS[0];
          return (
            <button
              type="button"
              className="profile-theme-toggle"
              aria-expanded={themeExpanded}
              onClick={() => setThemeExpanded((prev) => !prev)}
            >
              <span className="profile-theme-toggle__left">
                <span className="profile-theme-toggle__icon" aria-hidden="true">
                  <Palette size={19} />
                </span>
                <span className="profile-theme-toggle__info">
                  <h2>Tema &amp; Latar Belakang</h2>
                  <span className="profile-theme-toggle__meta">
                    <span
                      className="profile-theme-swatch-dot"
                      style={{ background: themeObj.swatches.primary }}
                      aria-hidden="true"
                    />
                    <strong>{themeObj.label}</strong>
                    <span aria-hidden="true">·</span>
                    <span>Latar: {bgObj.label}</span>
                  </span>
                </span>
              </span>
              <ChevronDown
                size={18}
                className={`profile-theme-chevron ${themeExpanded ? 'profile-theme-chevron--open' : ''}`}
                aria-hidden="true"
              />
            </button>
          );
        })()}

        {themeExpanded && (
          <div className="profile-theme-body animate-fade-in-up">
            <ThemeStudioPanel />
          </div>
        )}

        <div className="profile-font-divider" />

        <div className="profile-theme-header">
          <h3 className="eyebrow">Ukuran Huruf Baca</h3>
          <span className="text-xs text-secondary">Nyaman saat mata lelah</span>
        </div>
        <div className="profile-font-options" role="group" aria-label="Pilih ukuran huruf">
          {FONT_SCALE_OPTIONS.map((opt) => {
            const active = fontScale === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                className={`profile-font-btn profile-font-btn--${opt.id} ${active ? 'profile-font-btn--active' : ''}`}
                onClick={() => setFontScale(applyFontScale(opt.id))}
              >
                <span className="profile-font-sample" aria-hidden="true">{opt.sample}</span>
                <strong>{opt.label}</strong>
                <span className="profile-font-desc">{opt.desc}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* PWA Install Card */}
      <section className="profile-theme-card card animate-fade-in-up" style={{ animationDelay: '90ms' }} aria-label="Pasang aplikasi PWA">
        <div className="profile-theme-header">
          <h2 className="eyebrow">Aplikasi di Layar Utama (PWA)</h2>
          <span className="text-xs text-secondary">
            {pwa.isInstalled ? 'Sudah Terpasang' : 'Akses Lebih Cepat'}
          </span>
        </div>
        {pwa.isInstalled ? (
          <p className="text-xs text-secondary" style={{ margin: 0, lineHeight: 1.5 }}>
            Sahabat Bumil sudah terpasang di perangkat Mama. Selamat menikmati akses cepat kapan saja!
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <p className="text-xs text-secondary" style={{ margin: 0, lineHeight: 1.5 }}>
              Pasang Sahabat Bumil di layar utama HP agar terbuka layar penuh seperti aplikasi dan tetap nyaman saat sinyal kurang stabil.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-full"
              style={{ minHeight: '44px' }}
              onClick={handleInstallPwa}
            >
              <Smartphone size={16} aria-hidden="true" />
              <span>{pwa.canPromptNative ? 'Pasang Aplikasi Sahabat Bumil' : 'Lihat Cara Pasang di HP'}</span>
            </button>
            {pwaNotice && (
              <p className="text-xs" role="status" aria-live="polite" style={{ margin: 0, color: 'var(--color-secondary-dark)', lineHeight: 1.5 }}>
                {pwaNotice}
              </p>
            )}
          </div>
        )}
      </section>

      {/* Edit Sections */}
      <div className="profile-sections stagger-children" style={{ animationDelay: '100ms' }}>
        {/* Names */}
        <div id="profile-names-section" className="profile-section card">
          <button
            type="button"
            className="profile-section__header"
            onClick={() => startEdit('names')}
            aria-expanded={editing === 'names'}
          >
            <div className="profile-section__title">
              <User size={18} color="var(--color-text-secondary)" aria-hidden="true" />
              <div>
                <span className="eyebrow">Nama Orang Tua &amp; Anak</span>
                <p>
                  {profile.mamaName} &amp; {profile.papaName}
                  {profile.babyNickname ? ` · ${profile.babyNickname}` : ''}
                </p>
              </div>
            </div>
            <ChevronRight size={18} color="var(--color-text-tertiary)" aria-hidden="true" />
          </button>
          {editing === 'names' && (
            <div className="profile-section__form animate-fade-in-up">
              <div className="input-group">
                <label htmlFor="profile-mama-name">Nama Mama</label>
                <input
                  id="profile-mama-name"
                  type="text"
                  className="input-field"
                  value={form.mamaName || ''}
                  onChange={(e) => setForm((f) => ({ ...f, mamaName: e.target.value }))}
                />
              </div>
              <div className="input-group">
                <label htmlFor="profile-papa-name">Nama Papa</label>
                <input
                  id="profile-papa-name"
                  type="text"
                  className="input-field"
                  value={form.papaName || ''}
                  onChange={(e) => setForm((f) => ({ ...f, papaName: e.target.value }))}
                />
              </div>
              <div className="input-group">
                <label htmlFor="profile-baby-nickname">Nama Panggilan Anak (opsional)</label>
                <input
                  id="profile-baby-nickname"
                  type="text"
                  className="input-field"
                  placeholder="Contoh: Adek, Rayyan, atau Aisyah (boleh dikosongkan)"
                  value={form.babyNickname ?? ''}
                  onChange={(e) => setForm((f) => ({ ...f, babyNickname: e.target.value }))}
                />
              </div>
              <button type="button" className="btn btn-primary btn-full" onClick={handleSave}>
                <Save size={16} aria-hidden="true" />
                <span>Simpan</span>
              </button>
            </div>
          )}
        </div>

        {/* HPHT / HPL USG / Usia Kandungan */}
        <div className="profile-section card">
          <button
            type="button"
            className="profile-section__header"
            onClick={() => startEdit('hpht')}
            aria-expanded={editing === 'hpht'}
          >
            <div className="profile-section__title">
              <Calendar size={18} color="var(--color-text-secondary)" aria-hidden="true" />
              <div>
                <span className="eyebrow">Patokan Usia &amp; Tanggal Lahir</span>
                <p className="tabular-nums">
                  HPL {formatDateID(calculateDueDate(profile.hpht))} ·{' '}
                  {DATE_SOURCE_LABELS[profile.hphtSource || profile.clinicalContext?.dateSource || 'hpht']}
                </p>
              </div>
            </div>
            <ChevronRight size={18} color="var(--color-text-tertiary)" aria-hidden="true" />
          </button>
          {editing === 'hpht' && (
            <div className="profile-section__form animate-fade-in-up">
              <DueDateMethodInput
                value={form.hpht || ''}
                source={form.hphtSource || 'hpht'}
                idPrefix="profile-ddm"
                onChange={(nextHpht, nextSource) =>
                  setForm((f) => ({ ...f, hpht: nextHpht, hphtSource: nextSource }))
                }
              />
              <button type="button" className="btn btn-primary btn-full" onClick={handleSave} disabled={!form.hpht}>
                <Save size={16} aria-hidden="true" />
                <span>Simpan</span>
              </button>
            </div>
          )}
        </div>

        {/* Physical Baseline & BMI */}
        <div className="profile-section card">
          <button
            type="button"
            className="profile-section__header"
            onClick={() => startEdit('bodyStats')}
            aria-expanded={editing === 'bodyStats'}
          >
            <div className="profile-section__title">
              <Scale size={18} color="var(--color-text-secondary)" aria-hidden="true" />
              <div>
                <span className="eyebrow">Fisik &amp; IMT Pra-Hamil</span>
                <p className="tabular-nums">
                  {profile.heightCm && profile.prePregnancyWeight
                    ? `TB ${profile.heightCm} cm · BB ${profile.prePregnancyWeight} kg (IMT ${calculateBMI(profile.prePregnancyWeight, profile.heightCm)})`
                    : 'Belum diisi (Ketuk untuk atur)'}
                </p>
              </div>
            </div>
            <ChevronRight size={18} color="var(--color-text-tertiary)" aria-hidden="true" />
          </button>
          {editing === 'bodyStats' && (
            <div className="profile-section__form animate-fade-in-up">
              <div className="input-group">
                <label htmlFor="profile-height-cm">Tinggi Badan Ibu (cm)</label>
                <input
                  id="profile-height-cm"
                  type="number"
                  step="0.5"
                  className="input-field"
                  placeholder="Contoh: 158"
                  value={form.heightCm || ''}
                  onChange={(e) => setForm((f) => ({ ...f, heightCm: e.target.value }))}
                />
              </div>
              <div className="input-group">
                <label htmlFor="profile-pre-weight">Berat Badan Sebelum Hamil (kg)</label>
                <input
                  id="profile-pre-weight"
                  type="number"
                  step="0.1"
                  className="input-field"
                  placeholder="Contoh: 52.0"
                  value={form.prePregnancyWeight || ''}
                  onChange={(e) => setForm((f) => ({ ...f, prePregnancyWeight: e.target.value }))}
                />
              </div>
              <button type="button" className="btn btn-primary btn-full" onClick={handleSave}>
                <Save size={16} aria-hidden="true" />
                <span>Simpan</span>
              </button>
            </div>
          )}
        </div>

        {/* Hospital */}
        <div className="profile-section card">
          <button
            type="button"
            className="profile-section__header"
            onClick={() => startEdit('hospital')}
            aria-expanded={editing === 'hospital'}
          >
            <div className="profile-section__title">
              <Hospital size={18} color="var(--color-text-secondary)" aria-hidden="true" />
              <div>
                <span className="eyebrow">Rumah Sakit &amp; Dokter</span>
                <p>{profile.hospitalName || 'Belum diisi'}</p>
              </div>
            </div>
            <ChevronRight size={18} color="var(--color-text-tertiary)" aria-hidden="true" />
          </button>
          {editing === 'hospital' && (
            <div className="profile-section__form animate-fade-in-up">
              <div className="input-group">
                <label htmlFor="profile-hosp-name">Nama Rumah Sakit / Klinik</label>
                <input
                  id="profile-hosp-name"
                  type="text"
                  className="input-field"
                  placeholder="Contoh: RSIA Bunda"
                  value={form.hospitalName || ''}
                  onChange={(e) => setForm((f) => ({ ...f, hospitalName: e.target.value }))}
                />
              </div>
              <div className="input-group">
                <label htmlFor="profile-hosp-addr">Alamat RS (opsional)</label>
                <input
                  id="profile-hosp-addr"
                  type="text"
                  className="input-field"
                  placeholder="Contoh: Jl. Teuku Umar No. 12"
                  value={form.hospitalAddress || ''}
                  onChange={(e) => setForm((f) => ({ ...f, hospitalAddress: e.target.value }))}
                />
              </div>
              <div className="input-group">
                <label htmlFor="profile-doctor-name">Nama Dokter (opsional)</label>
                <input
                  id="profile-doctor-name"
                  type="text"
                  className="input-field"
                  placeholder="Contoh: dr. Rina, SpOG"
                  value={form.doctorName || ''}
                  onChange={(e) => setForm((f) => ({ ...f, doctorName: e.target.value }))}
                />
              </div>
              <button type="button" className="btn btn-primary btn-full" onClick={handleSave}>
                <Save size={16} aria-hidden="true" />
                <span>Simpan</span>
              </button>
            </div>
          )}
        </div>

        {/* Insurance */}
        <div className="profile-section card">
          <button
            type="button"
            className="profile-section__header"
            onClick={() => startEdit('insurance')}
            aria-expanded={editing === 'insurance'}
          >
            <div className="profile-section__title">
              <Shield size={18} color="var(--color-text-secondary)" aria-hidden="true" />
              <div>
                <span className="eyebrow">Asuransi Kesehatan</span>
                <p>{insuranceLabels[profile.insuranceType] || '-'}</p>
              </div>
            </div>
            <ChevronRight size={18} color="var(--color-text-tertiary)" aria-hidden="true" />
          </button>
          {editing === 'insurance' && (
            <div className="profile-section__form animate-fade-in-up">
              <div className="profile-insurance-options">
                {Object.entries(insuranceLabels).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={form.insuranceType === value}
                    className={`profile-insurance-option ${form.insuranceType === value ? 'profile-insurance-option--active' : ''}`}
                    onClick={() => setForm((f) => ({ ...f, insuranceType: value }))}
                  >
                    {label}
                  </button>
                ))}
              </div>
                <button type="button" className="btn btn-primary btn-full" onClick={handleSave}>
                <Save size={16} aria-hidden="true" />
                <span>Simpan</span>
              </button>
            </div>
          )}
        </div>

        {/* Kartu P4K & Birth Plan */}
        <div className="profile-section card">
          <button
            type="button"
            className="profile-section__header"
            onClick={() => startEdit('p4k')}
            aria-expanded={editing === 'p4k'}
          >
            <div className="profile-section__title">
              <ClipboardCheck size={18} color="var(--color-text-secondary)" aria-hidden="true" />
              <div>
                <span className="eyebrow">Kartu P4K &amp; Rencana Persalinan</span>
                <p>
                  {profile.p4k?.bloodType || profile.p4k?.donor1Name || profile.papaWhatsapp
                    ? `Gol. ${profile.p4k?.bloodType || '?'} ${profile.p4k?.rhesus || ''} · ${[profile.p4k?.donor1Name, profile.p4k?.donor2Name].filter(Boolean).length} Pendonor${profile.papaWhatsapp ? ' · WA Siap' : ''}`
                    : 'Gol. darah, donor, transport & WA Papa'}
                </p>
              </div>
            </div>
            <ChevronRight size={18} color="var(--color-text-tertiary)" aria-hidden="true" />
          </button>
          {editing === 'p4k' && (
            <div className="profile-section__form animate-fade-in-up">
              <div className="profile-p4k-row">
                <div className="input-group">
                  <label htmlFor="p4k-blood-type">Golongan Darah Ibu</label>
                  <select
                    id="p4k-blood-type"
                    className="input-field"
                    value={form.bloodType || ''}
                    onChange={(e) => setForm((f) => ({ ...f, bloodType: e.target.value }))}
                  >
                    <option value="">Belum tahu</option>
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="AB">AB</option>
                    <option value="O">O</option>
                  </select>
                </div>
                <div className="input-group">
                  <label htmlFor="p4k-rhesus">Rhesus</label>
                  <select
                    id="p4k-rhesus"
                    className="input-field"
                    value={form.rhesus || ''}
                    onChange={(e) => setForm((f) => ({ ...f, rhesus: e.target.value }))}
                  >
                    <option value="">Belum tahu</option>
                    <option value="+">Positif (+)</option>
                    <option value="-">Negatif (-)</option>
                  </select>
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="p4k-papa-wa">Nomor WhatsApp Papa / Pendamping</label>
                <input
                  id="p4k-papa-wa"
                  type="tel"
                  className="input-field tabular-nums"
                  placeholder="Contoh: 081234567890"
                  value={form.papaWhatsapp || ''}
                  onChange={(e) => setForm((f) => ({ ...f, papaWhatsapp: e.target.value }))}
                />
              </div>

              <div className="profile-p4k-row">
                <div className="input-group">
                  <label htmlFor="p4k-donor1-name">Calon Pendonor 1</label>
                  <input
                    id="p4k-donor1-name"
                    type="text"
                    className="input-field"
                    placeholder="Nama keluarga/teman"
                    value={form.donor1Name || ''}
                    onChange={(e) => setForm((f) => ({ ...f, donor1Name: e.target.value }))}
                  />
                </div>
                <div className="input-group">
                  <label htmlFor="p4k-donor1-phone">Telepon Pendonor 1</label>
                  <input
                    id="p4k-donor1-phone"
                    type="tel"
                    className="input-field tabular-nums"
                    placeholder="08..."
                    value={form.donor1Phone || ''}
                    onChange={(e) => setForm((f) => ({ ...f, donor1Phone: e.target.value }))}
                  />
                </div>
              </div>

              <div className="profile-p4k-row">
                <div className="input-group">
                  <label htmlFor="p4k-donor2-name">Calon Pendonor 2</label>
                  <input
                    id="p4k-donor2-name"
                    type="text"
                    className="input-field"
                    placeholder="Nama cadangan"
                    value={form.donor2Name || ''}
                    onChange={(e) => setForm((f) => ({ ...f, donor2Name: e.target.value }))}
                  />
                </div>
                <div className="input-group">
                  <label htmlFor="p4k-donor2-phone">Telepon Pendonor 2</label>
                  <input
                    id="p4k-donor2-phone"
                    type="tel"
                    className="input-field tabular-nums"
                    placeholder="08..."
                    value={form.donor2Phone || ''}
                    onChange={(e) => setForm((f) => ({ ...f, donor2Phone: e.target.value }))}
                  />
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="p4k-transport">Transportasi Siaga Persalinan</label>
                <input
                  id="p4k-transport"
                  type="text"
                  className="input-field"
                  placeholder="Contoh: Mobil pribadi / Mobil tetangga"
                  value={form.transport || ''}
                  onChange={(e) => setForm((f) => ({ ...f, transport: e.target.value }))}
                />
              </div>

              <div className="input-group">
                <label htmlFor="p4k-backup-hospital">RS / Faskes Cadangan</label>
                <input
                  id="p4k-backup-hospital"
                  type="text"
                  className="input-field"
                  placeholder="Contoh: RSUD Abdul Moeloek"
                  value={form.backupHospital || ''}
                  onChange={(e) => setForm((f) => ({ ...f, backupHospital: e.target.value }))}
                />
              </div>

              <div className="input-group">
                <label htmlFor="p4k-companion">Pendamping Utama Persalinan</label>
                <input
                  id="p4k-companion"
                  type="text"
                  className="input-field"
                  placeholder="Suami / Ibu"
                  value={form.companion || ''}
                  onChange={(e) => setForm((f) => ({ ...f, companion: e.target.value }))}
                />
              </div>

              <div className="profile-p4k-toggles">
                <button
                  type="button"
                  aria-pressed={Boolean(form.imdPreference)}
                  className={`profile-insurance-option ${form.imdPreference ? 'profile-insurance-option--active' : ''}`}
                  onClick={() => setForm((f) => ({ ...f, imdPreference: !f.imdPreference }))}
                >
                  {form.imdPreference ? '✓ ' : ''}Rencana Inisiasi Menyusu Dini (IMD)
                </button>
                <button
                  type="button"
                  aria-pressed={Boolean(form.roomingInPreference)}
                  className={`profile-insurance-option ${form.roomingInPreference ? 'profile-insurance-option--active' : ''}`}
                  onClick={() => setForm((f) => ({ ...f, roomingInPreference: !f.roomingInPreference }))}
                >
                  {form.roomingInPreference ? '✓ ' : ''}Rencana Rawat Gabung (Rooming-in)
                </button>
              </div>

              <button type="button" className="btn btn-primary btn-full" onClick={handleSave}>
                <Save size={16} aria-hidden="true" />
                <span>Simpan Kartu P4K</span>
              </button>
            </div>
          )}
        </div>

        {/* Data Klinis Tambahan (Prediksi USG) */}
        <div className="profile-section card">
          <button
            type="button"
            className="profile-section__header"
            onClick={() => startEdit('clinicalContext')}
            aria-expanded={editing === 'clinicalContext'}
          >
            <div className="profile-section__title">
              <Stethoscope size={18} color="var(--color-text-secondary)" aria-hidden="true" />
              <div>
                <span className="eyebrow">Data Klinis Tambahan (Prediksi USG)</span>
                <p>
                  {profile.clinicalContext?.pregnancyType
                    ? `${profile.clinicalContext.pregnancyType === 'twin' ? 'Kembar (Gemeli)' : 'Janin Tunggal'} · ${
                        profile.clinicalContext.gdmStatus === 'gdm' ? 'Diabetes Gestasional' : 'Gula Normal'
                      }`
                    : 'Tunggal/kembar, akurasi HPL & riwayat gula darah'}
                </p>
              </div>
            </div>
            <ChevronRight size={18} color="var(--color-text-tertiary)" aria-hidden="true" />
          </button>
          {editing === 'clinicalContext' && (
            <div className="profile-section__form animate-fade-in-up">
              <div className="input-group">
                <label htmlFor="ctx-pregnancy-type">Jenis Kehamilan</label>
                <select
                  id="ctx-pregnancy-type"
                  className="input-field"
                  value={form.pregnancyType || 'singleton'}
                  onChange={(e) => setForm((f) => ({ ...f, pregnancyType: e.target.value }))}
                >
                  <option value="singleton">Janin Tunggal</option>
                  <option value="twin">Kehamilan Kembar (Gemeli)</option>
                </select>
              </div>

              <div className="input-group">
                <label htmlFor="ctx-cycle">Siklus Haid &amp; Akurasi HPL</label>
                <select
                  id="ctx-cycle"
                  className="input-field"
                  value={form.cycleRegularity || 'regular'}
                  onChange={(e) => setForm((f) => ({ ...f, cycleRegularity: e.target.value }))}
                >
                  <option value="regular">Teratur (~28 hari)</option>
                  <option value="irregular">Tidak teratur</option>
                  <option value="tm1_confirmed">HPL sudah dikalibrasi USG Trimester 1 (CRL)</option>
                </select>
              </div>

              <div className="input-group">
                <label htmlFor="ctx-parity">Riwayat Persalinan</label>
                <select
                  id="ctx-parity"
                  className="input-field"
                  value={form.parity || 'first'}
                  onChange={(e) => setForm((f) => ({ ...f, parity: e.target.value }))}
                >
                  <option value="first">Kehamilan Pertama (G1P0)</option>
                  <option value="multipara">Sudah Pernah Melahirkan</option>
                </select>
              </div>

              {form.parity === 'multipara' && (
                <div className="input-group">
                  <label htmlFor="ctx-prev-bw">Berat Lahir Anak Sebelumnya</label>
                  <select
                    id="ctx-prev-bw"
                    className="input-field"
                    value={form.prevBirthWeight || 'normal'}
                    onChange={(e) => setForm((f) => ({ ...f, prevBirthWeight: e.target.value }))}
                  >
                    <option value="normal">Normal (2.500 - 4.000 g)</option>
                    <option value="low">Pernah BBLR (&lt; 2.500 g)</option>
                    <option value="high">Pernah Bayi Besar (&gt; 4.000 g)</option>
                  </select>
                </div>
              )}

              <div className="input-group">
                <label htmlFor="ctx-gdm">Status Gula Darah / Diabetes Gestasional</label>
                <select
                  id="ctx-gdm"
                  className="input-field"
                  value={form.gdmStatus || 'none'}
                  onChange={(e) => setForm((f) => ({ ...f, gdmStatus: e.target.value }))}
                >
                  <option value="none">Normal / Tidak Ada Riwayat</option>
                  <option value="screening">Belum Tes Gula Darah (TTGO)</option>
                  <option value="gdm">Terdiagnosis / Pantau Diabetes Gestasional</option>
                </select>
              </div>

              <button type="button" className="btn btn-primary btn-full" onClick={handleSave}>
                <Save size={16} aria-hidden="true" />
                <span>Simpan Data Klinis</span>
              </button>
            </div>
          )}
        </div>

        {/* Pengaturan AI Vision (BYOK) */}
        <div className="profile-section card">
          <button
            type="button"
            className="profile-section__header"
            onClick={() => startEdit('aiConfig')}
            aria-expanded={editing === 'aiConfig'}
          >
            <div className="profile-section__title">
              <Sparkles size={18} color="var(--color-text-secondary)" aria-hidden="true" />
              <div>
                <span className="eyebrow">Pengaturan AI Vision (Scan USG)</span>
                <p>
                  {aiSavedReady
                    ? `${AI_PROVIDER_PRESETS[aiForm.provider]?.label || aiForm.provider} · ${aiForm.model}`
                    : 'BYOK lokal: Gemini, OpenAI, OpenRouter, Custom API'}
                </p>
              </div>
            </div>
            <ChevronRight size={18} color="var(--color-text-tertiary)" aria-hidden="true" />
          </button>
          {editing === 'aiConfig' && (
            <div className="profile-section__form animate-fade-in-up">
              <p className="text-xs text-secondary" style={{ margin: 0, lineHeight: 1.45 }}>
                API Key disimpan <strong>hanya di perangkat Anda</strong> (tidak disinkronkan ke Supabase).
              </p>

              <div className="input-group">
                <label htmlFor="profile-ai-provider">Penyedia AI Vision</label>
                <select
                  id="profile-ai-provider"
                  className="input-field"
                  value={aiForm.provider}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    const preset = AI_PROVIDER_PRESETS[nextId] || AI_PROVIDER_PRESETS.gemini;
                    setAiTestStatus(null);
                    setAiForm((prev) => ({
                      ...prev,
                      provider: nextId,
                      model: preset.defaultModel,
                      baseUrl: preset.baseUrl,
                    }));
                  }}
                >
                  {Object.values(AI_PROVIDER_PRESETS).map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {preset.label}
                    </option>
                  ))}
                </select>
                <span className="profile-ai-help">{AI_PROVIDER_PRESETS[aiForm.provider]?.helpText}</span>
              </div>

              <div className="input-group">
                <label htmlFor="profile-ai-key">API Key</label>
                <div className="profile-ai-secret-row">
                  <input
                    id="profile-ai-key"
                    type={showAiKey ? 'text' : 'password'}
                    className="input-field"
                    placeholder={AI_PROVIDER_PRESETS[aiForm.provider]?.keyPlaceholder || 'Masukkan API Key'}
                    value={aiForm.apiKey}
                    onChange={(e) => setAiForm((prev) => ({ ...prev, apiKey: e.target.value }))}
                    autoComplete="off"
                  />
                  <button
                    type="button"
                    className="btn btn-ghost profile-ai-eye-btn"
                    onClick={() => setShowAiKey((prev) => !prev)}
                    aria-label={showAiKey ? 'Sembunyikan API Key' : 'Tampilkan API Key'}
                  >
                    {showAiKey ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                  </button>
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="profile-ai-model">Model Vision</label>
                <input
                  id="profile-ai-model"
                  type="text"
                  className="input-field"
                  placeholder={
                    aiForm.provider === 'openai_compatible'
                      ? 'Contoh: llama-3.2-90b-vision-preview'
                      : AI_PROVIDER_PRESETS[aiForm.provider]?.defaultModel
                  }
                  value={aiForm.model}
                  onChange={(e) => setAiForm((prev) => ({ ...prev, model: e.target.value }))}
                />
                {AI_PROVIDER_PRESETS[aiForm.provider]?.suggestions?.length > 0 && (
                  <div className="profile-ai-chips">
                    {AI_PROVIDER_PRESETS[aiForm.provider].suggestions.map((m) => (
                      <button
                        key={m}
                        type="button"
                        className={`profile-ai-chip ${aiForm.model === m ? 'profile-ai-chip--active' : ''}`}
                        onClick={() => setAiForm((prev) => ({ ...prev, model: m }))}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="input-group">
                <label htmlFor="profile-ai-baseurl">Base URL Endpoint</label>
                <input
                  id="profile-ai-baseurl"
                  type="url"
                  className="input-field"
                  placeholder="https://api.groq.com/openai/v1"
                  value={aiForm.baseUrl}
                  disabled={aiForm.provider !== 'openai_compatible'}
                  onChange={(e) => setAiForm((prev) => ({ ...prev, baseUrl: e.target.value }))}
                />
              </div>

              <div className="input-group">
                <span className="eyebrow" style={{ display: 'block', marginBottom: '6px' }}>
                  Mode Penyimpanan Key di Perangkat
                </span>
                <div className="profile-ai-storage-row">
                  <button
                    type="button"
                    aria-pressed={aiForm.storageMode === 'local'}
                    className={`profile-insurance-option ${aiForm.storageMode === 'local' ? 'profile-insurance-option--active' : ''}`}
                    onClick={() => setAiForm((prev) => ({ ...prev, storageMode: 'local' }))}
                  >
                    Simpan di Perangkat Ini
                  </button>
                  <button
                    type="button"
                    aria-pressed={aiForm.storageMode === 'session'}
                    className={`profile-insurance-option ${aiForm.storageMode === 'session' ? 'profile-insurance-option--active' : ''}`}
                    onClick={() => setAiForm((prev) => ({ ...prev, storageMode: 'session' }))}
                  >
                    Hanya Sesi Ini (Sementara)
                  </button>
                </div>
              </div>

              {aiTestStatus && (
                <div
                  className={`profile-cloud-status profile-cloud-status--${aiTestStatus.ok ? 'success' : 'error'}`}
                  role="status"
                >
                  {aiTestStatus.ok ? <Check size={14} aria-hidden="true" /> : <AlertCircle size={14} aria-hidden="true" />}
                  <span>{aiTestStatus.message}</span>
                </div>
              )}

              <div className="profile-ai-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleTestAiConfig}
                  disabled={isTestingAi || !aiForm.apiKey.trim()}
                >
                  {isTestingAi ? 'Menguji...' : 'Tes Koneksi'}
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleSaveAiConfig}
                >
                  <Save size={15} aria-hidden="true" />
                  <span>Simpan Pengaturan AI</span>
                </button>
              </div>

              {aiSavedReady && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm profile-ai-clear-btn"
                  onClick={handleClearAiConfig}
                >
                  <Trash2 size={14} aria-hidden="true" />
                  <span>Hapus API Key dari Perangkat</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Cloud Sync Card */}
      <section className="profile-cloud-card card animate-fade-in-up" style={{ animationDelay: '140ms' }} aria-label="Sinkronisasi Cloud">
        <div className="profile-cloud-head">
          <div className="profile-cloud-title">
            <Cloud size={18} color="var(--color-secondary-dark)" aria-hidden="true" />
            <div>
              <h2 className="eyebrow">Sinkronisasi Cloud</h2>
              <p className="text-xs text-secondary">
                {canCloudSync
                  ? `Akun: ${cloudSummary.accountEmail || session?.user?.email || 'Terhubung ke Supabase'}`
                  : isGuestSession
                    ? 'Mode Tamu aktif: data tersimpan aman secara lokal di perangkat ini'
                    : 'Koneksi Supabase tidak aktif pada pratinjau lokal'}
              </p>
            </div>
          </div>

          {canCloudSync && (
            <button
              type="button"
              className="btn btn-ghost btn-sm profile-cloud-refresh-btn"
              onClick={refreshCloudSummary}
              disabled={isCheckingCloud || isSyncing}
              title="Periksa status data di Supabase"
              aria-label="Periksa ulang status data cloud"
            >
              <RefreshCw size={14} className={isCheckingCloud ? 'profile-spin' : ''} aria-hidden="true" />
              <span>Cek</span>
            </button>
          )}
        </div>

        {canCloudSync && (
          <div className="profile-cloud-meta">
            <div className="profile-cloud-meta__row">
              <span className="profile-cloud-meta__label">Status Cloud</span>
              <span
                className={`profile-cloud-pill ${
                  isCheckingCloud
                    ? 'profile-cloud-pill--neutral'
                    : cloudSummary.error
                      ? 'profile-cloud-pill--error'
                      : cloudSummary.hasCloudData
                        ? 'profile-cloud-pill--ok'
                        : 'profile-cloud-pill--warn'
                }`}
              >
                {isCheckingCloud
                  ? 'Memeriksa...'
                  : cloudSummary.error
                    ? 'Gagal cek status'
                    : cloudSummary.hasCloudData
                      ? 'Data Tersimpan di Cloud'
                      : 'Belum Ada Data di Cloud'}
              </span>
            </div>

            <div className="profile-cloud-meta__row">
              <span className="profile-cloud-meta__label">Pembaruan Cloud Terakhir</span>
              <strong className="profile-cloud-meta__val tabular-nums">
                {isCheckingCloud
                  ? '...'
                  : cloudSummary.latestCloudUpdatedAt
                    ? formatSyncDateTime(cloudSummary.latestCloudUpdatedAt)
                    : 'Belum ada'}
              </strong>
            </div>

            <div className="profile-cloud-meta__row">
              <span className="profile-cloud-meta__label">Terakhir Unggah (Perangkat Ini)</span>
              <strong className="profile-cloud-meta__val tabular-nums">
                {formatSyncDateTime(cloudSummary.localMeta?.lastUploadedAt)}
              </strong>
            </div>

            <div className="profile-cloud-meta__row">
              <span className="profile-cloud-meta__label">Terakhir Tarik (Perangkat Ini)</span>
              <strong className="profile-cloud-meta__val tabular-nums">
                {formatSyncDateTime(cloudSummary.localMeta?.lastFetchedAt)}
              </strong>
            </div>

            {cloudSummary.hasCloudData && cloudSummary.counts && (
              <div className="profile-cloud-counts" aria-label="Ringkasan data tersimpan di cloud">
                <span>Kehamilan: <strong>{cloudSummary.counts.pregnancies}</strong></span>
                <span>USG: <strong>{cloudSummary.counts.usg}</strong></span>
                <span>Vital Ibu: <strong>{cloudSummary.counts.vitals}</strong></span>
                <span>Checklist: <strong>{cloudSummary.counts.checklist}</strong></span>
                <span>Jurnal: <strong>{cloudSummary.counts.journals}</strong></span>
                <span>Log Harian: <strong>{cloudSummary.counts.dailyLogs}</strong></span>
              </div>
            )}

            {cloudSummary.error && (
              <p className="text-xs" style={{ color: 'var(--color-danger)', margin: '6px 0 0' }}>
                {cloudSummary.error}
              </p>
            )}
          </div>
        )}

        {cloudStatus && (
          <div
            className={`profile-cloud-status profile-cloud-status--${cloudStatus.type} animate-scale-in`}
            role={cloudStatus.type === 'error' ? 'alert' : 'status'}
          >
            {cloudStatus.type === 'error' ? <AlertCircle size={14} aria-hidden="true" /> : <Check size={14} aria-hidden="true" />}
            <span>{cloudStatus.message}</span>
          </div>
        )}

        <div className="profile-cloud-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleFetchFromCloud}
            disabled={isSyncing || !canCloudSync}
          >
            {isSyncing ? 'Memuat...' : 'Tarik Cloud'}
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleSyncToCloud}
            disabled={isSyncing || !canCloudSync}
          >
            {isSyncing ? 'Menyinkronkan...' : 'Unggah ke Cloud'}
          </button>
        </div>

        {canCloudSync && (
          <label className="profile-autosync-row">
            <input
              type="checkbox"
              checked={autoSyncState.enabled}
              onChange={(e) => setAutoSyncEnabled(e.target.checked)}
            />
            <span className="profile-autosync-text">
              <strong>Sinkronisasi Otomatis (Auto-Sync)</strong>
              <span>
                {autoSyncState.syncing
                  ? 'Sedang mengunggah perubahan terbaru...'
                  : autoSyncState.enabled
                    ? autoSyncState.pending
                      ? 'Aktif · Ada perubahan yang sedang antre diunggah'
                      : 'Aktif · Catatan otomatis diunggah beberapa detik setelah disimpan'
                    : 'Nonaktif · Gunakan tombol Unggah ke Cloud secara manual'}
              </span>
            </span>
          </label>
        )}
      </section>

      {/* Export & Medical Summary Card */}
      <section className="profile-export-card card animate-fade-in-up" style={{ animationDelay: '160ms' }} aria-label="Ekspor dan cadangan data">
        <h2 className="eyebrow" style={{ display: 'block', marginBottom: '10px' }}>
          Ekspor &amp; Cadangan Data
        </h2>

        <button
          type="button"
          className="btn btn-secondary btn-full profile-export-action-btn"
          onClick={printMedicalSummary}
        >
          <Printer size={16} aria-hidden="true" />
          <span>Cetak / PDF Ringkasan Medis</span>
        </button>

        <div className="profile-backup-row">
          <button
            type="button"
            className="btn btn-ghost profile-backup-btn"
            onClick={exportDataToJSON}
          >
            <Download size={14} aria-hidden="true" />
            <span>Cadangkan JSON</span>
          </button>

          <label className="btn btn-ghost profile-backup-btn" htmlFor="profile-json-import">
            <Upload size={14} aria-hidden="true" />
            <span>Pulihkan JSON</span>
            <input
              id="profile-json-import"
              type="file"
              accept=".json"
              className="sr-only"
              onChange={handleFileImport}
            />
          </label>
        </div>
      </section>

      {/* Reset */}
      <div className="profile-reset animate-fade-in-up" style={{ animationDelay: '180ms' }}>
        {!showReset ? (
          <button type="button" className="btn btn-ghost" onClick={() => setShowReset(true)}>
            <RotateCcw size={16} aria-hidden="true" />
            <span>Reset Semua Data</span>
          </button>
        ) : (
          <div className="profile-reset__confirm card">
            <p className="text-sm"><strong>Yakin ingin reset?</strong> Semua data lokal akan dihapus.</p>
            <div className="profile-reset__actions">
              <button type="button" className="btn btn-ghost" onClick={() => setShowReset(false)}>Batal</button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ background: 'var(--color-danger)', color: 'var(--color-text-inverse)' }}
                onClick={handleReset}
              >
                Reset
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Logout */}
      <div className="profile-reset animate-fade-in-up" style={{ animationDelay: '200ms' }}>
        <button
          type="button"
          className="btn btn-ghost"
          style={{ color: 'var(--color-danger)', gap: '6px' }}
          onClick={handleLogout}
        >
          <LogOut size={16} aria-hidden="true" />
          <span>Keluar dari Akun</span>
        </button>
      </div>

      {/* App info */}
      <div className="profile-info animate-fade-in-up" style={{ animationDelay: '220ms' }}>
        <p className="text-xs text-tertiary" style={{ textAlign: 'center' }}>
          Sahabat Bumil v1.1 · Bersama dalam ikhtiar dan doa
        </p>
      </div>
    </div>
  );
}

export default Profile;
