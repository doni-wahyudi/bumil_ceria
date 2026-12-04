import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  Home,
  Calendar,
  CheckSquare,
  Sparkles,
  Pill,
  Luggage,
  Stethoscope,
  Apple,
  Calculator,
  Building2,
  Activity,
  Coins,
  Headphones,
  User,
  ChevronRight,
  Download,
  Search,
  HeartPulse,
  FileHeart,
  Baby,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useSupplements } from '../hooks/useSupplements';
import { usePwaInstall } from '../utils/pwaInstall';
import './MobileStickyHeader.css';

const ROUTE_TITLES = {
  '/': 'Bumil Ceria',
  '/timeline': 'Timeline & USG',
  '/checklist': 'Checklist Kehamilan',
  '/profile': 'Profil & Pengaturan',
  '/supplements': 'Suplemen & Vitamin',
  '/islamic-companion': 'Bumil Islami & Jurnal',
  '/hospital-bag': 'Tas Bersalin RS',
  '/doctor-notes': 'Catatan & USG AI',
  '/usg-tracker': 'Jadwal & Rekaman USG',
  '/maternal-vitals': 'Kesehatan Mama',
  '/nutrition': 'Nutrisi & Mitos',
  '/calculator': 'Kalkulator HPL',
  '/hospitals': 'Faskes & Dokter Pilihan',
  '/labor-tools': 'Tendangan & Kontraksi',
  '/cost-simulator': 'Simulasi Biaya',
  '/symptom-tracker': 'Pelacak Gejala Harian',
  '/birth-plan': 'Rencana Persalinan',
  '/postpartum': 'Pasca-Persalinan & ASI',
};

const DRAWER_GROUPS = [
  {
    title: 'Utama & Harian',
    items: [
      { path: '/', label: 'Beranda', icon: Home },
      { path: '/supplements', label: 'Suplemen & Vitamin', icon: Pill, showBadge: true },
      { path: '/symptom-tracker', label: 'Pelacak Gejala Harian', icon: HeartPulse },
      { path: '/islamic-companion', label: 'Bumil Islami & Jurnal', icon: Sparkles },
      { path: '/timeline', label: 'Timeline & Jadwal USG', icon: Calendar },
      { path: '/checklist', label: 'Checklist Kehamilan', icon: CheckSquare },
    ],
  },
  {
    title: 'Kesehatan & Persiapan',
    items: [
      { path: '/doctor-notes', label: 'Catatan Dokter & USG AI', icon: Stethoscope },
      { path: '/nutrition', label: 'Nutrisi & Mitos', icon: Apple },
      { path: '/birth-plan', label: 'Rencana Persalinan', icon: FileHeart },
      { path: '/hospital-bag', label: 'Tas Bersalin RS', icon: Luggage },
      { path: '/labor-tools', label: 'Tendangan & Kontraksi', icon: Activity },
      { path: '/postpartum', label: 'Pasca-Persalinan & ASI', icon: Baby },
    ],
  },
  {
    title: 'Alat & Informasi',
    items: [
      { path: '/calculator', label: 'Kalkulator HPL / CRL', icon: Calculator },
      { path: '/hospitals', label: 'Faskes & Dokter Pilihan', icon: Building2 },
      { path: '/cost-simulator', label: 'Simulasi Biaya Lahiran', icon: Coins },
      { path: '/profile', label: 'Profil & Pengaturan', icon: User },
    ],
  },
];

const EDGE_SWIPE_ZONE_PX = 28;
const SWIPE_THRESHOLD_PX = 52;
const DRAWER_WIDTH_PX = 296;

function MobileStickyHeader({ onOpenAudio, onOpenSearch }) {
  const { profile, pregnancyData, role, setRole } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const trimester = pregnancyData?.trimester?.number || 1;
  const { loaded, doneCount, totalCount } = useSupplements(trimester);
  const remainingSupplements = loaded ? Math.max(0, totalCount - doneCount) : 0;
  const pwa = usePwaInstall();

  // Bind open state to the current pathname so route changes close the drawer without an effect
  const [drawerPath, setDrawerPath] = useState(null);
  const open = drawerPath === location.pathname;

  const [dragOffset, setDragOffset] = useState(null);
  const touchRef = useRef({ active: false, mode: null, startX: 0, startY: 0, locked: false });
  const closeBtnRef = useRef(null);

  const openDrawer = () => setDrawerPath(location.pathname);
  const closeDrawer = () => setDrawerPath(null);

  // Lock page scroll & handle Escape key while drawer is open
  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setDrawerPath(null);
    };
    window.addEventListener('keydown', onKeyDown);

    const rafId = requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    return () => {
      cancelAnimationFrame(rafId);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  // Left-edge swipe-right to open & swipe-left to close
  useEffect(() => {
    const onTouchStart = (e) => {
      if (e.touches.length !== 1) return;
      const touch = e.touches[0];
      if (!open && touch.clientX <= EDGE_SWIPE_ZONE_PX) {
        touchRef.current = {
          active: true,
          mode: 'open',
          startX: touch.clientX,
          startY: touch.clientY,
          locked: false,
        };
      } else if (open) {
        touchRef.current = {
          active: true,
          mode: 'close',
          startX: touch.clientX,
          startY: touch.clientY,
          locked: false,
        };
      }
    };

    const onTouchMove = (e) => {
      const state = touchRef.current;
      if (!state.active || e.touches.length !== 1) return;
      const touch = e.touches[0];
      const dx = touch.clientX - state.startX;
      const dy = touch.clientY - state.startY;

      if (!state.locked) {
        if (Math.abs(dy) > 12 && Math.abs(dy) >= Math.abs(dx)) {
          state.active = false;
          setDragOffset(null);
          return;
        }
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.3) {
          state.locked = true;
        } else {
          return;
        }
      }

      if (state.mode === 'open') {
        const clamped = Math.max(0, Math.min(DRAWER_WIDTH_PX, dx));
        setDragOffset(-DRAWER_WIDTH_PX + clamped);
      } else if (state.mode === 'close') {
        const clamped = Math.min(0, Math.max(-DRAWER_WIDTH_PX, dx));
        setDragOffset(clamped);
      }
    };

    const onTouchEnd = (e) => {
      const state = touchRef.current;
      if (!state.active) return;
      const touch = e.changedTouches[0];
      const dx = touch ? touch.clientX - state.startX : 0;

      if (state.locked) {
        if (state.mode === 'open' && dx >= SWIPE_THRESHOLD_PX) {
          setDrawerPath(location.pathname);
        } else if (state.mode === 'close' && dx <= -SWIPE_THRESHOLD_PX) {
          setDrawerPath(null);
        }
      }

      touchRef.current.active = false;
      touchRef.current.locked = false;
      setDragOffset(null);
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [open, location.pathname]);

  const pageTitle = ROUTE_TITLES[location.pathname] || 'Bumil Ceria';
  const isHome = location.pathname === '/';

  const handleNavigate = (path) => {
    setDrawerPath(null);
    if (location.pathname !== path) {
      navigate(path);
    }
  };

  const handleOpenAudio = () => {
    setDrawerPath(null);
    onOpenAudio?.();
  };

  const isDragging = dragOffset !== null;
  const drawerStyle = isDragging
    ? { transform: `translateX(${dragOffset}px)`, transition: 'none' }
    : undefined;
  const backdropOpacity = isDragging
    ? Math.max(0, Math.min(1, (DRAWER_WIDTH_PX + dragOffset) / DRAWER_WIDTH_PX))
    : undefined;

  return (
    <>
      <header className="m-header">
        <button
          type="button"
          className="m-header__menu-btn"
          onClick={openDrawer}
          aria-label="Buka menu fitur"
          aria-expanded={open}
          aria-controls="mobile-feature-drawer"
        >
          <Menu size={22} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="m-header__brand"
          onClick={() => handleNavigate('/')}
          aria-label={isHome ? 'Bumil Ceria Beranda' : 'Kembali ke Beranda Bumil Ceria'}
        >
          <img
            src={`${import.meta.env.BASE_URL}logo.jpg`}
            alt=""
            width={28}
            height={28}
            className="m-header__logo"
          />
          <span className="m-header__title-wrap">
            <strong className="m-header__title">{pageTitle}</strong>
            {pregnancyData && (
              <span className="m-header__sub tabular-nums">
                Mg {pregnancyData.currentWeek}, Hr {pregnancyData.currentDay}
                {profile?.childNumber > 1 ? ` · Anak ke-${profile.childNumber}` : ''}
              </span>
            )}
          </span>
        </button>

        <div className="m-header__actions">
          {onOpenSearch && (
            <button
              type="button"
              className="m-header__icon-btn"
              onClick={() => {
                setDrawerPath(null);
                onOpenSearch();
              }}
              aria-label="Cari cepat fitur, suplemen, atau panduan"
            >
              <Search size={19} aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            className={`m-header__icon-btn ${location.pathname === '/supplements' ? 'm-header__icon-btn--active' : ''}`}
            onClick={() => handleNavigate('/supplements')}
            aria-label={
              remainingSupplements > 0
                ? `Suplemen dan Vitamin, ${remainingSupplements} belum diminum hari ini`
                : 'Suplemen dan Vitamin'
            }
          >
            <Pill size={19} aria-hidden="true" />
            {remainingSupplements > 0 && (
              <span className="m-header__badge tabular-nums" aria-hidden="true">
                {remainingSupplements}
              </span>
            )}
          </button>

          <button
            type="button"
            className="m-header__icon-btn"
            onClick={handleOpenAudio}
            aria-label="Buka Audio Relaksasi"
          >
            <Headphones size={19} aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Backdrop overlay */}
      <div
        className={`m-drawer-backdrop ${open || isDragging ? 'm-drawer-backdrop--visible' : ''}`}
        style={isDragging ? { opacity: backdropOpacity, transition: 'none' } : undefined}
        onClick={closeDrawer}
        aria-hidden="true"
      />

      {/* Left Swipe-In Navigation Drawer (hidden by default) */}
      <aside
        id="mobile-feature-drawer"
        className={`m-drawer ${open ? 'm-drawer--open' : ''} ${isDragging ? 'm-drawer--dragging' : ''}`}
        style={drawerStyle}
        role="dialog"
        aria-modal={open ? 'true' : undefined}
        aria-hidden={!open && !isDragging}
        aria-label="Menu pintasan fitur Bumil Ceria"
      >
        <div className="m-drawer__top">
          <div className="m-drawer__brand">
            <img
              src={`${import.meta.env.BASE_URL}logo.jpg`}
              alt="Bumil Ceria"
              width={38}
              height={38}
              className="m-drawer__logo"
            />
            <div className="m-drawer__brand-text">
              <strong>Bumil Ceria</strong>
              <span className="tabular-nums">
                {pregnancyData
                  ? `Anak ke-${profile?.childNumber || 1} · Mg ${pregnancyData.currentWeek}, Hr ${pregnancyData.currentDay}`
                  : 'Pendamping Kehamilan'}
              </span>
            </div>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="m-drawer__close"
            onClick={closeDrawer}
            aria-label="Tutup menu"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="m-drawer__profile-bar">
          <span className="m-drawer__user">
            {role === 'mama'
              ? profile?.mamaName || profile?.name || 'Mama'
              : profile?.papaName || profile?.partnerName || 'Papa'}
          </span>
          <button
            type="button"
            className={`m-drawer__role-btn ${role === 'mama' ? 'm-drawer__role-btn--mama' : 'm-drawer__role-btn--papa'}`}
            onClick={() => setRole(role === 'mama' ? 'papa' : 'mama')}
          >
            Mode: {role === 'mama' ? 'Mama' : 'Papa'}
          </button>
        </div>

        <nav className="m-drawer__nav" aria-label="Pintasan semua fitur">
          {DRAWER_GROUPS.map((group) => (
            <div key={group.title} className="m-drawer__group">
              <span className="m-drawer__group-title">{group.title}</span>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.path;
                return (
                  <button
                    key={item.path}
                    type="button"
                    className={`m-drawer__item ${active ? 'm-drawer__item--active' : ''}`}
                    onClick={() => handleNavigate(item.path)}
                    aria-current={active ? 'page' : undefined}
                  >
                    <Icon size={18} aria-hidden="true" />
                    <span className="m-drawer__item-label">{item.label}</span>
                    {item.showBadge && loaded && totalCount > 0 && (
                      <span className="m-drawer__item-pill tabular-nums">
                        {doneCount}/{totalCount}
                      </span>
                    )}
                    <ChevronRight size={15} className="m-drawer__item-arrow" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          ))}

          <div className="m-drawer__group">
            <span className="m-drawer__group-title">Ketenangan &amp; Aplikasi</span>
            <button type="button" className="m-drawer__item" onClick={handleOpenAudio}>
              <Headphones size={18} aria-hidden="true" />
              <span className="m-drawer__item-label">Audio Relaksasi &amp; Napas</span>
              <ChevronRight size={15} className="m-drawer__item-arrow" aria-hidden="true" />
            </button>
            {!pwa.isInstalled && (
              <button
                type="button"
                className="m-drawer__item"
                onClick={async () => {
                  if (pwa.canPromptNative) {
                    closeDrawer();
                    await pwa.triggerInstall();
                  } else {
                    handleNavigate('/profile');
                  }
                }}
              >
                <Download size={18} aria-hidden="true" />
                <span className="m-drawer__item-label">Pasang Aplikasi di HP (PWA)</span>
                <ChevronRight size={15} className="m-drawer__item-arrow" aria-hidden="true" />
              </button>
            )}
          </div>
        </nav>

        <div className="m-drawer__footer">
          <span>Geser lembut dari tepi kiri layar kapan saja untuk membuka pintasan fitur</span>
        </div>
      </aside>
    </>
  );
}

export default MobileStickyHeader;
