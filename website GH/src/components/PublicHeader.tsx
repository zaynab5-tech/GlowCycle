import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Menu, X } from 'lucide-react';
import { useGlowCycle } from '../context/GlowCycleContext';
import { BrandLogo } from './BrandLogo';
import './PublicHeader.css';

export function PublicHeader() {
  const { state } = useGlowCycle();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="gc-pub-header">
      <div className="gc-container gc-pub-header__inner">
        <BrandLogo to="/" />

        <nav className="gc-pub-nav" aria-label="Primary">
          <a href="#pillars" className="gc-pub-nav__link">
            Pillars
          </a>
          <a href="#resting" className="gc-pub-nav__link">
            How Resting Works
          </a>
          {state.auth.isSignedIn ? (
            <Link to="/dashboard" className="gc-btn gc-btn--filled gc-btn--compact">
              <LayoutDashboard size={17} aria-hidden="true" />
              Open Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="gc-btn gc-btn--text gc-btn--compact">
                Log in
              </Link>
              <Link to="/signup" className="gc-btn gc-btn--filled gc-btn--compact">
                Start My Garden
              </Link>
            </>
          )}
        </nav>

        <button
          type="button"
          className="gc-pub-menu-btn"
          aria-expanded={menuOpen}
          aria-controls="gc-mobile-nav"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
        </button>
      </div>

      {menuOpen && (
        <nav id="gc-mobile-nav" className="gc-pub-mobile-nav" aria-label="Mobile primary">
          <a href="#pillars" className="gc-pub-mobile-nav__link" onClick={() => setMenuOpen(false)}>
            Four Self-Care Pillars
          </a>
          <a href="#resting" className="gc-pub-mobile-nav__link" onClick={() => setMenuOpen(false)}>
            How Resting Works
          </a>
          <div className="gc-pub-mobile-nav__actions">
            {state.auth.isSignedIn ? (
              <button
                type="button"
                className="gc-btn gc-btn--filled gc-btn--full"
                onClick={() => {
                  setMenuOpen(false);
                  navigate('/dashboard');
                }}
              >
                <LayoutDashboard size={18} aria-hidden="true" />
                Open Dashboard
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="gc-btn gc-btn--outlined gc-btn--full"
                  onClick={() => setMenuOpen(false)}
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="gc-btn gc-btn--filled gc-btn--full"
                  onClick={() => setMenuOpen(false)}
                >
                  Start My Garden
                </Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
