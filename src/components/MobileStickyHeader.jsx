import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Menu,
  ArrowLeft,
  X,
  Home,
  Pill,
  Headphones,
  User,
  Download,
  Search,
  HelpCircle,
  Palette,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useSupplements } from '../hooks/useSupplements';
import { usePwaInstall } from '../utils/pwaInstall';
import { HUB_ROLES, ROLE_SHORTCUTS } from '../data/homeModules';
import { openTutorial } from '../utils/tutorialState';
import { getRoleAvatarSrc } from '../utils/profileAvatars';
import './MobileStickyHeader.css';

const ROUTE_TITLES = {
  '/': 'Sahabat Bumil',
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
  '/baby-names': 'Rekomendasi Nama Bayi',
  '/activities': 'Aktivitas & Gerak Sehat',
  '/prenatal-yoga': 'Yoga Prenatal Aman',
  '/safety-checker': 'Cek Aman Bumil',
  '/lab-vaccines': 'Tes Lab Wajib & Vaksin',
  '/checkup-prep': 'Siap Kontrol Dokter',
  '/emergency-ready': 'Siaga Berangkat Lahiran',
  '/newborn-shopping': 'Belanja Newborn & Budget',
  '/newborn-docs': 'Dokumen Bayi Baru Lahir',
  '/memory-album': 'Album Perut & Foto USG',
  '/articles': 'Artikel & Pengetahuan',
};

const MAIN_ROUTES = ['/', '/timeline', '/checklist', '/profile'];
// Wider left-side swipe zone (up to 96px) avoids conflict with Android system Back gesture (0-28px)
const EDGE_SWIPE_ZONE_PX = 96;
const SWIPE_THRESHOLD_PX = 44;
const QUICK_FLICK_DX = 26;
const QUICK_FLICK_MS = 230;
const DRAWER_WIDTH_PX = 304;

function isInsideInteractiveHorizontalControl(target) {
  let node = target instanceof Element ? target : null;
  while (node && node !== document.body) {
    if (node.tagName === 'INPUT' && node.getAttribute('type') === 'range') return true;
    const style = window.getComputedStyle(node);
    const overflowX = style.overflowX;
    if (
      (overflowX === 'auto' || overflowX === 'scroll') &&
      node.scrollWidth > node.clientWidth + 6 &&
      node.scrollLeft > 4
    ) {
      return true;
    }
    node = node.parentElement;
  }
  return false;
}

function MobileStickyHeader({ onOpenAudio, onOpenSearch, onOpenThemeStudio }) {
  const { profile, pregnancyData, activeHub, setActiveHub, setRole } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const baseUrl = import.meta.env.BASE_URL;

  const trimester = pregnancyData?.trimester?.number || 1;
  const { loaded, doneCount, totalCount } = useSupplements(trimester);
  const remainingSupplements = loaded ? Math.max(0, totalCount - doneCount) : 0;
  const pwa = usePwaInstall();

  const [drawerPath, setDrawerPath] = useState(null);
  const open = drawerPath === location.pathname;

  const [dragOffset, setDragOffset] = useState(null);
  const touchRef = useRef({
    active: false,
    mode: null,
    startX: 0,
    startY: 0,
    startTime: 0,
    locked: false,
  });
  const closeBtnRef = useRef(null);

  const openDrawer = () => setDrawerPath(location.pathname);
  const closeDrawer = () => setDrawerPath(null);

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

  useEffect(() => {
    const onTouchStart = (e) => {
      if (e.touches.length !== 1) return;
      const touch = e.touches[0];
      // Do not hijack swipes while a full-screen dialog/modal (like spotlight tour or theme modal) is open
      if (!open && document.querySelector('.ft-tour-layer, .ft-backdrop, .fv-theme-backdrop')) return;
      if (!open && touch.clientX <= EDGE_SWIPE_ZONE_PX) {
        if (isInsideInteractiveHorizontalControl(e.target)) return;
        touchRef.current = {
          active: true,
          mode: 'open',
          startX: touch.clientX,
          startY: touch.clientY,
          startTime: Date.now(),
          locked: false,
        };
      } else if (open) {
        touchRef.current = {
          active: true,
          mode: 'close',
          startX: touch.clientX,
          startY: touch.clientY,
          startTime: Date.now(),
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
        if (Math.abs(dy) > 14 && Math.abs(dy) >= Math.abs(dx)) {
          state.active = false;
          setDragOffset(null);
          return;
        }
        // Only lock "open" when dragging rightward, and "close" when dragging leftward
        const rightDirection = state.mode === 'open' ? dx > 10 : dx < -10;
        if (rightDirection && Math.abs(dx) > Math.abs(dy) * 1.25) {
          state.locked = true;
        } else if (Math.abs(dx) > 14 && !rightDirection) {
          state.active = false;
          setDragOffset(null);
          return;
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
      const dt = Math.max(1, Date.now() - state.startTime);

      if (state.locked) {
        const quickRight = dx >= QUICK_FLICK_DX && dt <= QUICK_FLICK_MS;
        const quickLeft = dx <= -QUICK_FLICK_DX && dt <= QUICK_FLICK_MS;
        if (state.mode === 'open' && (dx >= SWIPE_THRESHOLD_PX || quickRight)) {
          setDrawerPath(location.pathname);
        } else if (state.mode === 'close' && (dx <= -SWIPE_THRESHOLD_PX || quickLeft)) {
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

  const pageTitle = ROUTE_TITLES[location.pathname] || 'Sahabat Bumil';
  const isHome = location.pathname === '/';
  const isMainRoute = MAIN_ROUTES.includes(location.pathname);
  const currentHub = activeHub || 'mama';
  const drawerShortcuts = ROLE_SHORTCUTS[currentHub] || ROLE_SHORTCUTS.mama;

  const handleBack = () => {
    setDrawerPath(null);
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  const handleNavigate = (path) => {
    setDrawerPath(null);
    if (location.pathname !== path) {
      navigate(path);
    }
  };

  const handleShortcutTap = (item) => {
    if (item.action === 'audio') {
      setDrawerPath(null);
      onOpenAudio?.();
      return;
    }
    if (currentHub === 'papa' && item.path === '/checklist') {
      setRole('papa');
    } else if (currentHub === 'mama' && item.path === '/checklist') {
      setRole('mama');
    }
    if (item.path) {
      handleNavigate(item.path);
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
        {!isMainRoute && (
          <button
            type="button"
            className="m-header__menu-btn"
            onClick={handleBack}
            aria-label="Kembali ke halaman sebelumnya"
          >
            <ArrowLeft size={21} aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          className="m-header__menu-btn"
          onClick={openDrawer}
          aria-label="Buka menu fitur"
          aria-expanded={open}
          aria-controls="mobile-feature-drawer"
        >
          <Menu size={21} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="m-header__brand"
          onClick={() => handleNavigate('/')}
          aria-label={isHome ? 'Sahabat Bumil Beranda' : 'Kembali ke Beranda Sahabat Bumil'}
        >
          {isMainRoute && (
            <img
              src={`${baseUrl}logo.jpg`}
              alt=""
              width={28}
              height={28}
              className="m-header__logo"
            />
          )}
          <span className="m-header__title-wrap">
            <strong className="m-header__title">{pageTitle}</strong>
            {pregnancyData && (
              <span className="m-header__sub tabular-nums">
                Mg {pregnancyData.currentWeek}, Hr {pregnancyData.currentDay}
                {profile?.babyNickname
                  ? ` · ${profile.babyNickname}`
                  : profile?.childNumber > 1
                    ? ` · Anak ke-${profile.childNumber}`
                    : ''}
              </span>
            )}
          </span>
        </button>

        <div className="m-header__actions">
          {onOpenSearch && isMainRoute && (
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

          {isMainRoute && (
            <button
              type="button"
              className="m-header__icon-btn"
              onClick={handleOpenAudio}
              aria-label="Buka Audio Relaksasi"
            >
              <Headphones size={19} aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            className="m-header__icon-btn"
            onClick={() => {
              setDrawerPath(null);
              openTutorial('steps');
            }}
            aria-label="Bantuan, panduan fitur, dan FAQ"
            title="Panduan & FAQ"
          >
            <HelpCircle size={19} aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Subtle left-edge swipe hint handle (purely visual cue for right-swipe drawer) */}
      {!open && !isDragging && (
        <span className="m-edge-grip" aria-hidden="true" />
      )}

      <div
        className={`m-drawer-backdrop ${open || isDragging ? 'm-drawer-backdrop--visible' : ''}`}
        style={isDragging ? { opacity: backdropOpacity, transition: 'none' } : undefined}
        onClick={closeDrawer}
        aria-hidden="true"
      />

      {/* Compact 3-Role Icon-Grid Slide-In Drawer */}
      <aside
        id="mobile-feature-drawer"
        className={`m-drawer ${open ? 'm-drawer--open' : ''} ${isDragging ? 'm-drawer--dragging' : ''}`}
        style={drawerStyle}
        role="dialog"
        aria-modal={open ? 'true' : undefined}
        aria-hidden={!open && !isDragging}
        aria-label="Menu pintasan fitur Sahabat Bumil"
      >
        <div className="m-drawer__top">
          <div className="m-drawer__brand">
            <img
              src={`${baseUrl}logo.jpg`}
              alt="Sahabat Bumil"
              width={34}
              height={34}
              className="m-drawer__logo"
            />
            <div className="m-drawer__brand-text">
              <strong>Sahabat Bumil</strong>
              <span className="tabular-nums">
                {pregnancyData
                  ? `Anak ke-${profile?.childNumber || 1} · Mg ${pregnancyData.currentWeek}, Hr ${pregnancyData.currentDay}`
                  : 'Bersama dalam ikhtiar dan doa'}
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

        {/* Compact 3-Role Switcher */}
        <div className="m-drawer__hub-bar" role="tablist" aria-label="Pilih ruang peran">
          {HUB_ROLES.map((hub) => {
            const active = currentHub === hub.id;
            return (
              <button
                key={hub.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`m-drawer__hub-pill m-drawer__hub-pill--${hub.id} ${
                  active ? 'm-drawer__hub-pill--active' : ''
                }`}
                onClick={() => setActiveHub(hub.id)}
              >
                <img
                  src={getRoleAvatarSrc(profile, hub.id, baseUrl)}
                  alt=""
                  width={22}
                  height={22}
                  className="m-drawer__hub-avatar"
                />
                <span>{hub.label}</span>
              </button>
            );
          })}
        </div>

        {/* Compact 3-Column Icon Shortcut Grid (Grouped: Utama & Lainnya) */}
        <nav className="m-drawer__nav" aria-label="Pintasan ikon fitur">
          {[
            {
              label: 'Fitur Utama',
              items: drawerShortcuts.filter((s) => s.tier === 'core'),
            },
            {
              label: 'Fitur Lainnya',
              items: drawerShortcuts.filter((s) => s.tier !== 'core'),
            },
          ]
            .filter((g) => g.items.length > 0)
            .map((group) => (
              <div key={group.label} className="m-drawer__section">
                <span className="m-drawer__section-label">{group.label}</span>
                <div className="m-drawer__icon-grid">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isCurrent = item.path && location.pathname === item.path;
                    const showSupBadge = item.path === '/supplements' && loaded && totalCount > 0;
                    return (
                      <button
                        key={`${currentHub}-${item.id}`}
                        type="button"
                        className={`m-drawer__tile ${isCurrent ? 'm-drawer__tile--active' : ''}`}
                        onClick={() => handleShortcutTap(item)}
                        aria-current={isCurrent ? 'page' : undefined}
                      >
                        {showSupBadge && (
                          <span className="m-drawer__tile-badge tabular-nums">
                            {doneCount}/{totalCount}
                          </span>
                        )}
                        <span
                          className={`m-drawer__tile-icon m-drawer__tile-icon--${item.tone}`}
                          aria-hidden="true"
                        >
                          <Icon size={19} strokeWidth={2} />
                        </span>
                        <span className="m-drawer__tile-label">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
        </nav>

        {/* Bottom Compact Quick Dock */}
        <div className="m-drawer__dock">
          <div className="m-drawer__dock-row">
            <button
              type="button"
              className={`m-drawer__dock-btn ${isHome ? 'm-drawer__dock-btn--active' : ''}`}
              onClick={() => handleNavigate('/')}
            >
              <Home size={17} aria-hidden="true" />
              <span>Beranda</span>
            </button>
            {onOpenSearch && (
              <button
                type="button"
                className="m-drawer__dock-btn"
                onClick={() => {
                  setDrawerPath(null);
                  onOpenSearch();
                }}
              >
                <Search size={17} aria-hidden="true" />
                <span>Cari</span>
              </button>
            )}
            <button
              type="button"
              className="m-drawer__dock-btn"
              onClick={handleOpenAudio}
            >
              <Headphones size={17} aria-hidden="true" />
              <span>Audio</span>
            </button>
            <button
              type="button"
              className={`m-drawer__dock-btn ${location.pathname === '/profile' ? 'm-drawer__dock-btn--active' : ''}`}
              onClick={() => handleNavigate('/profile')}
            >
              <User size={17} aria-hidden="true" />
              <span>Profil</span>
            </button>
          </div>

          {onOpenThemeStudio && (
            <button
              type="button"
              className="m-drawer__install-btn"
              onClick={() => {
                setDrawerPath(null);
                onOpenThemeStudio();
              }}
            >
              <Palette size={15} aria-hidden="true" />
              <span>Tema &amp; Latar Belakang Khusus</span>
            </button>
          )}

          {!pwa.isInstalled && (
            <button
              type="button"
              className="m-drawer__install-btn"
              onClick={async () => {
                if (pwa.canPromptNative) {
                  closeDrawer();
                  await pwa.triggerInstall();
                } else {
                  handleNavigate('/profile');
                }
              }}
            >
              <Download size={15} aria-hidden="true" />
              <span>Pasang Aplikasi di HP (PWA)</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
}

export default MobileStickyHeader;
