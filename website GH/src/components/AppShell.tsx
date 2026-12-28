import type { ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  Droplets,
  Flower2,
  Home,
  LayoutDashboard,
  LogOut,
  Moon,
  Settings,
  Smile,
  Sparkles,
  User,
} from 'lucide-react';
import { useGlowCycle } from '../context/GlowCycleContext';
import { STAGE_META } from '../data/demoSeed';
import { BrandLogo } from './BrandLogo';
import './AppShell.css';

interface AppShellProps {
  children: ReactNode;
}

const PLANNED_LINKS = [
  { label: 'Garden', icon: Flower2 },
  { label: 'Skincare', icon: Sparkles },
  { label: 'Water', icon: Droplets },
  { label: 'Sleep', icon: Moon },
  { label: 'Mood', icon: Smile },
  { label: 'History', icon: CalendarDays },
  { label: 'Settings', icon: Settings },
] as const;

export function AppShell({ children }: AppShellProps) {
  const { state, signOut } = useGlowCycle();
  const navigate = useNavigate();

  const plants = Object.values(state.garden.plants);
  const avgPoints = Math.round(plants.reduce((sum, p) => sum + p.points, 0) / plants.length);
  const bloomingCount = plants.filter((p) => p.stage >= 3).length;
  const userName = state.auth.currentUser?.name || state.profile.name || 'Student';
  const userInitials = userName
    .split(/\s+/)
    .map((part) => part[0]?.toUpperCase())
    .slice(0, 2)
    .join('');

  const handleSignOut = () => {
    signOut();
    navigate('/');
  };

  return (
    <div className="gc-shell">
      {/* Desktop Sidebar (>= 1024px) & Tablet Rail (600-1023px) */}
      <aside className="gc-sidebar" aria-label="Application navigation">
        <div className="gc-sidebar__brand">
          <span className="gc-sidebar__brand-full">
            <BrandLogo to="/" />
          </span>
          <span className="gc-sidebar__brand-compact">
            <BrandLogo to="/" compact />
          </span>
        </div>

        <nav className="gc-sidebar__nav">
          <div className="gc-sidebar__section-label">Menu</div>
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `gc-nav-item ${isActive ? 'gc-nav-item--active' : ''}`
            }
          >
            <LayoutDashboard size={20} aria-hidden="true" />
            <span className="gc-nav-item__label">Home</span>
          </NavLink>

          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `gc-nav-item ${isActive ? 'gc-nav-item--active' : ''}`
            }
          >
            <Home size={20} aria-hidden="true" />
            <span className="gc-nav-item__label">Home</span>
          </NavLink>

          {PLANNED_LINKS.map(({ label, icon: Icon }) => (
            <NavLink key={label} to={`/${label.toLowerCase()}`} title={label}
              className={({ isActive }) => `gc-nav-item ${isActive ? 'gc-nav-item--active' : ''}`}>
              <Icon size={19} aria-hidden="true" />
              <span className="gc-nav-item__label">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="gc-sidebar__footer">
          <div className="gc-sidebar__garden-chip">
            <Flower2 size={18} aria-hidden="true" style={{ color: 'var(--gc-tertiary)', flexShrink: 0 }} />
            <div className="gc-sidebar__garden-text">
              <div style={{ fontSize: '0.8125rem', fontWeight: 600 }}>
                {bloomingCount} of 4 blooming
              </div>
              <div className="gc-caption gc-tabular">
                Avg {avgPoints} pts · {STAGE_META[avgPoints >= 70 ? 3 : avgPoints >= 40 ? 2 : 1].label}
              </div>
            </div>
          </div>

          <div className="gc-sidebar__user">
            <span className="gc-avatar" aria-hidden="true">
              {userInitials || <User size={16} />}
            </span>
            <div className="gc-sidebar__user-meta">
              <div className="gc-sidebar__user-name">{userName}</div>
              <div className="gc-caption">
                {state.auth.isSignedIn ? 'Local demo' : 'Preview mode'}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="gc-nav-item gc-nav-item--signout"
            onClick={handleSignOut}
          >
            <LogOut size={19} aria-hidden="true" />
            <span className="gc-nav-item__label">
              {state.auth.isSignedIn ? 'Log out' : 'Exit preview'}
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="gc-shell__body">
        {/* Compact mobile top header */}
        <header className="gc-mobile-topbar">
          <BrandLogo to="/" />
          <button
            type="button"
            className="gc-btn gc-btn--text gc-btn--compact"
            onClick={handleSignOut}
            aria-label={state.auth.isSignedIn ? 'Log out' : 'Exit preview'}
          >
            <LogOut size={18} aria-hidden="true" />
            <span>{state.auth.isSignedIn ? 'Log out' : 'Exit'}</span>
          </button>
        </header>

        <nav className="gc-mobile-links" aria-label="All pages">
          {PLANNED_LINKS.map(({ label }) => (
            <NavLink key={label} to={`/${label.toLowerCase()}`}>{label}</NavLink>
          ))}
        </nav>

        <main id="main-content" className="gc-shell__main">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (< 600px) */}
      <nav className="gc-bottom-nav" aria-label="Mobile navigation">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `gc-bottom-nav__item ${isActive ? 'gc-bottom-nav__item--active' : ''}`
          }
        >
          <span className="gc-bottom-nav__pill">
            <Home size={20} aria-hidden="true" />
          </span>
          <span>Home</span>
        </NavLink>
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `gc-bottom-nav__item ${isActive ? 'gc-bottom-nav__item--active' : ''}`
          }
        >
          <span className="gc-bottom-nav__pill">
            <LayoutDashboard size={20} aria-hidden="true" />
          </span>
          <span>Home</span>
        </NavLink>
        <NavLink
          to="/auth"
          className={({ isActive }) =>
            `gc-bottom-nav__item ${isActive ? 'gc-bottom-nav__item--active' : ''}`
          }
        >
          <span className="gc-bottom-nav__pill">
            <User size={20} aria-hidden="true" />
          </span>
          <span>Account</span>
        </NavLink>
      </nav>
    </div>
  );
}
