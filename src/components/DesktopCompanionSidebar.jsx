import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Calendar,
  CheckSquare,
  Home,
  User,
  Luggage,
  Stethoscope,
  Apple,
  Calculator,
  Building2,
  Activity,
  Coins,
  Headphones,
  PhoneCall,
  AlertTriangle,
  ShieldAlert,
  Sparkles,
  Pill,
  Search,
  HeartPulse,
  FileHeart,
  Baby,
  Star,
  HelpCircle,
  BookOpen,
  Palette,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LAMPUNG_HOSPITALS } from '../data/lampungHospitals';
import { getCustomProviders, getCustomProvidersEventName } from '../utils/storage';
import { openTutorial } from '../utils/tutorialState';
import './DesktopCompanionSidebar.css';

export default function DesktopCompanionSidebar({ onOpenAudio, onOpenSearch, onOpenThemeStudio }) {
  const { profile, pregnancyData, role, setRole } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [customProviders, setCustomProviders] = useState([]);

  useEffect(() => {
    let cancelled = false;
    const loadProviders = () => {
      getCustomProviders().then((list) => {
        if (!cancelled && Array.isArray(list)) {
          setCustomProviders(list);
        }
      });
    };
    loadProviders();
    const evt = getCustomProvidersEventName();
    window.addEventListener(evt, loadProviders);
    return () => {
      cancelled = true;
      window.removeEventListener(evt, loadProviders);
    };
  }, []);

  if (!profile) return null;

  const navItems = [
    { path: '/', label: 'Beranda', icon: Home },
    { path: '/timeline', label: 'Timeline & Jadwal USG', icon: Calendar },
    { path: '/checklist', label: 'Checklist Kehamilan', icon: CheckSquare },
    { path: '/supplements', label: 'Suplemen & Vitamin', icon: Pill },
    { path: '/safety-checker', label: 'Cek Aman (Skincare/Obat)', icon: ShieldAlert },
    { path: '/lab-vaccines', label: 'Tes Lab Wajib & Vaksin', icon: Stethoscope },
    { path: '/checkup-prep', label: 'Siap Kontrol Dokter', icon: Calendar },
    { path: '/emergency-ready', label: 'Siaga Berangkat (Papa)', icon: PhoneCall },
    { path: '/activities', label: 'Aktivitas & Gerak Sehat', icon: Activity },
    { path: '/prenatal-yoga', label: 'Yoga Prenatal & Variasi Alat', icon: HeartPulse },
    { path: '/newborn-shopping', label: 'Belanja Newborn & Budget', icon: Coins },
    { path: '/newborn-docs', label: 'Dokumen Bayi Baru Lahir', icon: CheckSquare },
    { path: '/memory-album', label: 'Album Perut & Foto USG', icon: Baby },
    { path: '/symptom-tracker', label: 'Pelacak Gejala Harian', icon: HeartPulse },
    { path: '/islamic-companion', label: 'Bumil Islami & Jurnal', icon: Sparkles },
    { path: '/doctor-notes', label: 'Catatan & Tanya Dokter', icon: Stethoscope },
    { path: '/nutrition', label: 'Nutrisi & Mitos', icon: Apple },
    { path: '/articles', label: 'Artikel & Pengetahuan', icon: BookOpen },
    { path: '/birth-plan', label: 'Rencana Persalinan', icon: FileHeart },
    { path: '/hospital-bag', label: 'Tas Bersalin RS', icon: Luggage },
    { path: '/labor-tools', label: 'Tendangan & Kontraksi', icon: Activity },
    { path: '/postpartum', label: 'Pasca-Persalinan & ASI', icon: Baby },
    { path: '/baby-names', label: 'Rekomendasi Nama Bayi', icon: HeartPulse },
    { path: '/calculator', label: 'Kalkulator HPL / CRL', icon: Calculator },
    { path: '/hospitals', label: 'Faskes & Dokter Pilihan', icon: Building2 },
    { path: '/cost-simulator', label: 'Simulasi Biaya Lahiran', icon: Coins },
    { path: '/billing', label: 'Paket & Uji Coba 30 Hari', icon: Star },
    { path: '/profile', label: 'Profil & Pengaturan', icon: User },
  ];

  const sortedCustom = [...customProviders]
    .filter((p) => p?.phone)
    .sort((a, b) => Number(Boolean(b.isFavorite)) - Number(Boolean(a.isFavorite)))
    .slice(0, 3);
  const defaultEmergencySlots = Math.max(2, 4 - sortedCustom.length);

  return (
    <>
      {/* Left Companion Panel */}
      <aside className="desktop-sidebar desktop-sidebar--left" aria-label="Navigasi Desktop">
        <div className="desk-brand">
          <div className="desk-logo" style={{ padding: 0, overflow: 'hidden' }}>
            <img
              src={`${import.meta.env.BASE_URL}logo.jpg`}
              alt="Sahabat Bumil"
              width={44}
              height={44}
              style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }}
            />
          </div>
          <div>
            <p className="desk-brand-title">Sahabat Bumil</p>
            <p className="text-xs text-secondary">Bersama dalam ikhtiar dan doa</p>
          </div>
        </div>

        {/* Status Profile Pill */}
        <div className="desk-profile-card card">
          <div className="desk-profile-header">
            <strong>{profile.mamaName || 'Mama'} &amp; {profile.papaName || 'Papa'}</strong>
            <button
              type="button"
              className={`desk-role-toggle ${role === 'mama' ? 'desk-role--mama' : 'desk-role--papa'}`}
              onClick={() => setRole(role === 'mama' ? 'papa' : 'mama')}
              aria-label={`Ganti mode tampilan ke ${role === 'mama' ? 'Papa' : 'Mama'}`}
            >
              Mode: {role === 'mama' ? 'Mama' : 'Papa'}
            </button>
          </div>
          {pregnancyData && (
            <div className="desk-pregnancy-metric">
              <div className="desk-week-pill tabular-nums">
                Anak ke-{profile.childNumber || 1}
                {profile.babyNickname ? ` (${profile.babyNickname})` : ''} · Mg {pregnancyData.currentWeek}, Hr {pregnancyData.currentDay}
              </div>
              <p className="text-xs text-secondary tabular-nums" style={{ marginTop: '6px' }}>
                {pregnancyData.trimester?.label || 'Trimester'} · {pregnancyData.exactProgress ?? pregnancyData.progress}% · Sisa {pregnancyData.daysRemaining} hr
              </p>
            </div>
          )}
        </div>

        {/* Quick Search Trigger */}
        {onOpenSearch && (
          <button
            type="button"
            className="desk-search-trigger card"
            onClick={onOpenSearch}
            aria-label="Cari cepat fitur, suplemen, atau panduan"
          >
            <Search size={16} aria-hidden="true" />
            <span className="desk-search-trigger__label">Cari cepat...</span>
            <kbd className="desk-search-trigger__kbd">Ctrl K</kbd>
          </button>
        )}

        {/* Feature Tutorial & FAQ Trigger */}
        <button
          type="button"
          className="desk-help-trigger card"
          onClick={() => openTutorial('steps')}
          aria-label="Panduan langkah fitur ini dan FAQ"
        >
          <HelpCircle size={16} aria-hidden="true" />
          <span className="desk-search-trigger__label">Panduan Fitur &amp; FAQ</span>
          <span className="desk-help-trigger__pill">?</span>
        </button>

        {/* Audio Relaxation Quick Card */}
        <button
          type="button"
          className="desk-audio-card card"
          onClick={onOpenAudio}
        >
          <span className="desk-audio-icon" aria-hidden="true">
            <Headphones size={20} />
          </span>
          <span className="desk-audio-info">
            <strong>Audio Relaksasi</strong>
            <span className="desk-audio-desc text-xs text-secondary">Denyut rahim, ombak &amp; napas 4-7-8</span>
          </span>
        </button>

        {/* Theme & Custom Background Quick Card */}
        {onOpenThemeStudio && (
          <button
            type="button"
            className="desk-audio-card card"
            onClick={onOpenThemeStudio}
          >
            <span className="desk-audio-icon" aria-hidden="true">
              <Palette size={20} />
            </span>
            <span className="desk-audio-info">
              <strong>Tema &amp; Latar Khusus</strong>
              <span className="desk-audio-desc text-xs text-secondary">9 model tema &amp; 10 motif latar</span>
            </span>
          </button>
        )}

        {/* Navigation Links */}
        <nav className="desk-nav-menu" aria-label="Menu Cepat">
          <span className="desk-menu-title">Menu Cepat</span>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                type="button"
                className={`desk-nav-btn ${isActive ? 'desk-nav-btn--active' : ''}`}
                onClick={() => navigate(item.path)}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Right Companion Panel */}
      <aside className="desktop-sidebar desktop-sidebar--right" aria-label="Informasi Darurat & Faskes">
        {/* Emergency Quick Action */}
        <div className="desk-alert-card card">
          <div className="desk-alert-header">
            <ShieldAlert size={20} aria-hidden="true" />
            <strong>Kontak IGD Siaga 24 Jam</strong>
          </div>
          <p className="text-xs text-secondary" style={{ marginBottom: '10px' }}>
            Simpan tenang di sini, agar Mama &amp; Papa mudah menghubungi RS terdekat kapan saja dibutuhkan:
          </p>

          <div className="desk-emergency-list">
            {sortedCustom.map((p) => (
              <a
                key={`custom-${p.id}`}
                href={`tel:${String(p.phone).replace(/[^\d+]/g, '')}`}
                className="desk-emergency-item desk-emergency-item--custom"
                aria-label={`Telepon ${p.name}`}
              >
                <div className="desk-em-info">
                  <strong className="desk-em-name">
                    {p.isFavorite && <Star size={12} className="desk-em-star" aria-hidden="true" />}
                    <span>{p.name}</span>
                  </strong>
                  <span className="text-xs text-secondary tabular-nums">
                    {p.city ? `${p.city} · ` : ''}{p.phone}
                  </span>
                </div>
                <span className="desk-em-call-btn desk-em-call-btn--primary">
                  <PhoneCall size={14} aria-hidden="true" /> Hubungi
                </span>
              </a>
            ))}

            {LAMPUNG_HOSPITALS.slice(0, defaultEmergencySlots).map((h) => (
              <a
                key={h.id}
                href={`tel:${h.phoneRaw || h.phone}`}
                className="desk-emergency-item"
                aria-label={`Telepon IGD ${h.name}`}
              >
                <div className="desk-em-info">
                  <strong>{h.name}</strong>
                  <span className="text-xs text-secondary tabular-nums">{h.phone}</span>
                </div>
                <span className="desk-em-call-btn">
                  <PhoneCall size={14} aria-hidden="true" /> Hubungi
                </span>
              </a>
            ))}
          </div>
        </div>

        {/* Red Flags Card */}
        <div className="desk-redflags-card card">
          <div className="desk-redflags-header">
            <AlertTriangle size={18} aria-hidden="true" />
            <strong>Sinyal untuk Segera Periksa</strong>
          </div>
          <ul className="desk-redflags-list text-xs">
            <li>Keluar bercak atau perdarahan segar dari jalan lahir</li>
            <li>Cairan ketuban terasa merembes atau pecah lebih awal</li>
            <li>Pusing berat, pandangan kabur, atau nyeri ulu hati</li>
            <li>Gerakan si Kecil terasa jauh berkurang (&lt; 10 gerakan dalam 2 jam)</li>
            <li>Demam tinggi &gt; 38°C atau tubuh menggigil</li>
          </ul>
        </div>
      </aside>
    </>
  );
}
