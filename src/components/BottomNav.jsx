import { NavLink, useLocation } from 'react-router-dom';
import { Home, CalendarDays, BookOpen, CheckSquare, User } from 'lucide-react';
import './BottomNav.css';

const navItems = [
  { path: '/', label: 'Beranda', icon: Home },
  { path: '/timeline', label: 'Timeline', icon: CalendarDays },
  { path: '/articles', label: 'Artikel', icon: BookOpen },
  { path: '/checklist', label: 'Checklist', icon: CheckSquare },
  { path: '/profile', label: 'Profil', icon: User },
];

function BottomNav() {
  const location = useLocation();
  const activeIndex = navItems.findIndex(({ path }) => location.pathname === path);

  return (
    <nav className="bottom-nav" id="bottom-nav" aria-label="Navigasi Utama">
      <div
        className="bottom-nav__track"
        style={{
          '--nav-count': navItems.length,
          '--active-index': activeIndex >= 0 ? activeIndex : 0,
        }}
      >
        {activeIndex >= 0 && (
          <span className="bottom-nav__active-pill" aria-hidden="true" />
        )}
        {navItems.map(({ path, label, icon: Icon }) => {
          const isActive = location.pathname === path;
          return (
            <NavLink
              key={path}
              to={path}
              className={`bottom-nav__item ${isActive ? 'bottom-nav__item--active' : ''}`}
              aria-label={label}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="bottom-nav__icon-wrap">
                <Icon
                  size={20}
                  strokeWidth={isActive ? 2.4 : 1.9}
                  aria-hidden="true"
                />
              </span>
              <span className="bottom-nav__label">{label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

export default BottomNav;
