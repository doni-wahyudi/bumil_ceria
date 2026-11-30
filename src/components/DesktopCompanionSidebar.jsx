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
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LAMPUNG_HOSPITALS } from '../data/lampungHospitals';
import './DesktopCompanionSidebar.css';

export default function DesktopCompanionSidebar({ onOpenAudio }) {
  const { profile, pregnancyData, role, setRole } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  if (!profile) return null;

  const navItems = [
    { path: '/', label: 'Beranda', icon: Home },
    { path: '/timeline', label: 'Timeline & Jadwal USG', icon: Calendar },
    { path: '/checklist', label: 'Checklist Kehamilan', icon: CheckSquare },
    { path: '/supplements', label: 'Suplemen & Vitamin', icon: Pill },
    { path: '/islamic-companion', label: 'Bumil Islami & Jurnal', icon: Sparkles },
    { path: '/hospital-bag', label: 'Tas Bersalin RS', icon: Luggage },
    { path: '/doctor-notes', label: 'Catatan & Tanya Dokter', icon: Stethoscope },
    { path: '/nutrition', label: 'Nutrisi & Mitos', icon: Apple },
    { path: '/calculator', label: 'Kalkulator HPL / CRL', icon: Calculator },
    { path: '/hospitals', label: 'Faskes Bandar Lampung', icon: Building2 },
    { path: '/labor-tools', label: 'Tendangan & Kontraksi', icon: Activity },
    { path: '/cost-simulator', label: 'Simulasi Biaya Lahiran', icon: Coins },
    { path: '/profile', label: 'Profil & Pengaturan', icon: User },
  ];

  return (
    <>
      {/* Left Companion Panel */}
      <aside className="desktop-sidebar desktop-sidebar--left" aria-label="Navigasi Desktop">
        <div className="desk-brand">
          <div className="desk-logo" style={{ padding: 0, overflow: 'hidden' }}>
            <img
              src={`${import.meta.env.BASE_URL}logo.jpg`}
              alt="Bumil Ceria"
              width={44}
              height={44}
              style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }}
            />
          </div>
          <div>
            <p className="desk-brand-title">Bumil Ceria</p>
            <p className="text-xs text-secondary">Perjalanan Indah Bersama</p>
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
                Anak ke-{profile.childNumber || 1} · Mg {pregnancyData.currentWeek}, Hr {pregnancyData.currentDay}
              </div>
              <p className="text-xs text-secondary tabular-nums" style={{ marginTop: '6px' }}>
                {pregnancyData.trimester?.label || 'Trimester'} · {pregnancyData.exactProgress ?? pregnancyData.progress}% · Sisa {pregnancyData.daysRemaining} hr
              </p>
            </div>
          )}
        </div>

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
            <strong>Panggilan IGD Siaga 24 Jam</strong>
          </div>
          <p className="text-xs text-secondary" style={{ marginBottom: '10px' }}>
            Hubungi langsung IGD Rumah Sakit Bandar Lampung jika terjadi gawat darurat:
          </p>

          <div className="desk-emergency-list">
            {LAMPUNG_HOSPITALS.slice(0, 4).map((h) => (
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
            <strong>Tanda Bahaya Kehamilan</strong>
          </div>
          <ul className="desk-redflags-list text-xs">
            <li>Perdarahan segar dari jalan lahir</li>
            <li>Ketuban pecah atau merembes dini</li>
            <li>Pusing berputar, pandangan kabur, atau nyeri ulu hati (tanda Preeklamsia)</li>
            <li>Gerakan janin berkurang drastis (&lt; 10 tendangan dalam 2 jam)</li>
            <li>Demam tinggi &gt; 38°C atau menggigil</li>
          </ul>
        </div>
      </aside>
    </>
  );
}
