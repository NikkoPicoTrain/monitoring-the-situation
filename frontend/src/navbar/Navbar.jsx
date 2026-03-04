import { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import { NAV_PAGES } from './navData';
import { useAuth } from '../hooks/useAuth';
import './navbar.css';

function getLocalTzAbbr() {
  try {
    const parts = Intl.DateTimeFormat(undefined, { timeZoneName: 'short' }).formatToParts(new Date());
    const tz = parts.find(p => p.type === 'timeZoneName');
    return tz ? tz.value : 'LOCAL';
  } catch { return 'LOCAL'; }
}

const NAV_ITEMS = NAV_PAGES.map(({ id, label }) => ({
  id,
  label,
}));

const Navbar = forwardRef(function Navbar({
  title,
  logoSrc,
  activePage,
  onNavigate,
  theme,
  themes = [],
  onToggleTheme,
  onSetTheme,
  useGlobe,
  onToggleGlobe,
  liveFeedOpen,
  onToggleLiveFeed,
  twitchOpen,
  onToggleTwitch,
  chatOpen,
  onToggleChat,
  musicPlaying,
  onToggleMusic,
  musicVolume,
  onVolumeChange,
  isFullscreen,
  onToggleFullscreen,
  collapsed,
  onToggleCollapse,
  onOpenAccount,
}, ref) {
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [showLoginMenu, setShowLoginMenu] = useState(false);
  const loginMenuRef = useRef(null);

  useImperativeHandle(ref, () => ({
    openLoginMenu() {
      setShowLoginMenu(true);
    },
  }));
  const [clock, setClock] = useState({ local: '', utc: '', tz: '' });

  useEffect(() => {
    const tz = getLocalTzAbbr();
    const tick = () => {
      setClock({
        local: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }),
        utc: new Date().toISOString().slice(11, 19),
        tz,
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const currentTheme = themes.find(t => t.id === theme);

  const {
    user,
    profile,
    loading: authLoading,
    isAuthenticated,
    isAnonymous,
    signInWithGoogle,
    signInWithTwitter,
    signInAsGuest,
    upgradeAccount,
    upgradeToTwitter,
    signOut,
  } = useAuth();

  // Close login menu when clicking outside
  useEffect(() => {
    if (!showLoginMenu) return;
    const handleClickOutside = (e) => {
      if (loginMenuRef.current && !loginMenuRef.current.contains(e.target)) {
        setShowLoginMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showLoginMenu]);

  const handleGoogleLogin = async () => {
    setShowLoginMenu(false);
    try {
      await signInWithGoogle();
    } catch { /* AuthContext sets error state */ }
  };

  const handleTwitterLogin = async () => {
    setShowLoginMenu(false);
    try {
      await signInWithTwitter();
    } catch { /* AuthContext sets error state */ }
  };

  const handleGuestLogin = async () => {
    setShowLoginMenu(false);
    try {
      await signInAsGuest();
    } catch { /* AuthContext sets error state */ }
  };

  const handleUpgrade = async () => {
    setShowLoginMenu(false);
    try {
      await upgradeAccount();
    } catch { /* AuthContext sets error state */ }
  };

  const handleUpgradeToTwitter = async () => {
    setShowLoginMenu(false);
    try {
      await upgradeToTwitter();
    } catch { /* AuthContext sets error state */ }
  };

  const handleLogout = async () => {
    setShowLoginMenu(false);
    try {
      await signOut();
    } catch { /* AuthContext sets error state */ }
  };

  // Determine display name for the button label
  const displayName = profile?.display_name
    || (isAnonymous ? `Guest_${user?.uid?.slice(0, 6) || ''}` : null);

  return (
    <div className={`navbar-frame ${collapsed ? 'collapsed' : ''}`}>
      <header className="navbar" aria-label="Primary">
        <div className="navbar-left">
          <button
            type="button"
            className="navbar-logo"
            onClick={() => onNavigate(null)}
            aria-label="Go to live map"
          >
            <span className="navbar-title">{title}</span>
          </button>
        </div>

        <nav className="navbar-links" aria-label="Site">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`navbar-link ${isActive ? 'active' : ''}`}
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                title={item.label}
            >
              <span className="navbar-link-label">{item.label}</span>
            </button>
          );
        })}
        </nav>

        <div className="navbar-clock">
          <span className="navbar-clock-label">{clock.tz}</span>
          <span className="navbar-clock-value">{clock.local}</span>
        </div>

        <div className="navbar-actions">
          {/* ========================================
              LOGIN / ACCOUNT BUTTON
              ========================================
              - Unauthenticated: Shows "Login" → dropdown with Google / Guest
              - Anonymous:       Shows guest name → dropdown with Upgrade / Logout
              - Authenticated:   Shows display name → dropdown with Logout
              SECURITY: Auth actions are delegated to AuthContext which wraps
              Firebase Auth SDK methods. No tokens are exposed here. */}
          <div className="navbar-login-wrap" ref={loginMenuRef}>
            {authLoading ? (
              <span className="navbar-login navbar-login--loading" aria-busy="true">
                &middot;&middot;&middot;
              </span>
            ) : isAuthenticated ? (
              <button
                type="button"
                className="navbar-login navbar-login--active"
                onClick={() => setShowLoginMenu((prev) => !prev)}
                aria-haspopup="true"
                aria-expanded={showLoginMenu}
                title={displayName || 'Account'}
              >
                {displayName || 'Account'}
              </button>
            ) : (
              <button
                type="button"
                className="navbar-login"
                onClick={() => setShowLoginMenu((prev) => !prev)}
                aria-haspopup="true"
                aria-expanded={showLoginMenu}
              >
                Login
              </button>
            )}

            {showLoginMenu && (
              <div className="navbar-login-menu" role="menu" aria-label="Account menu">
                {!isAuthenticated ? (
                  <>
                    <button
                      type="button"
                      className="navbar-login-menu-item"
                      role="menuitem"
                      onClick={handleGoogleLogin}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
                        <path d="M12 8v8M8 12h8" />
                      </svg>
                      Continue with Google
                    </button>
                    <button
                      type="button"
                      className="navbar-login-menu-item"
                      role="menuitem"
                      onClick={handleTwitterLogin}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 4l11.733 16h4.267l-11.733-16zM4 20l6.768-6.768M20 4l-6.768 6.768" />
                      </svg>
                      Continue with X
                    </button>
                    <button
                      type="button"
                      className="navbar-login-menu-item"
                      role="menuitem"
                      onClick={handleGuestLogin}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                      Continue as Guest
                    </button>
                  </>
                ) : (
                  <>
                    <div className="navbar-login-menu-header">
                      <span className="navbar-login-menu-name">{displayName}</span>
                      {isAnonymous && (
                        <span className="navbar-login-menu-badge">Guest</span>
                      )}
                      {profile?.subscription_status === 'pro' && (
                        <span className="navbar-login-menu-badge navbar-login-menu-badge--pro">Pro</span>
                      )}
                    </div>
                    {isAnonymous && (
                      <>
                      <button
                        type="button"
                        className="navbar-login-menu-item navbar-login-menu-item--upgrade"
                        role="menuitem"
                        onClick={handleUpgrade}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="17 1 21 5 17 9" />
                          <path d="M3 11V9a4 4 0 014-4h14" />
                          <polyline points="7 23 3 19 7 15" />
                          <path d="M21 13v2a4 4 0 01-4 4H3" />
                        </svg>
                        Upgrade to Google
                      </button>
                      <button
                        type="button"
                        className="navbar-login-menu-item navbar-login-menu-item--upgrade"
                        role="menuitem"
                        onClick={handleUpgradeToTwitter}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M4 4l11.733 16h4.267l-11.733-16zM4 20l6.768-6.768M20 4l-6.768 6.768" />
                        </svg>
                        Upgrade to X
                      </button>
                      </>
                    )}
                    <button
                      type="button"
                      className="navbar-login-menu-item"
                      role="menuitem"
                      onClick={() => { setShowLoginMenu(false); onOpenAccount?.(); }}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                      Account
                    </button>
                    <button
                      type="button"
                      className="navbar-login-menu-item"
                      role="menuitem"
                      onClick={handleLogout}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
                        <polyline points="16 17 21 12 16 7" />
                        <line x1="21" y1="12" x2="9" y2="12" />
                      </svg>
                      Sign out
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            className={`navbar-icon-btn ${liveFeedOpen ? 'navbar-icon-btn--active' : ''}`}
            onClick={onToggleLiveFeed}
            aria-label={liveFeedOpen ? 'Close live feed' : 'Open live feed'}
            title={liveFeedOpen ? 'Close live feed' : 'Open live feed'}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="23 7 16 12 23 17 23 7" fill={liveFeedOpen ? 'currentColor' : 'none'} />
              <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
            </svg>
          </button>

          <button
            type="button"
            className={`navbar-icon-btn ${twitchOpen ? 'navbar-icon-btn--active' : ''}`}
            onClick={onToggleTwitch}
            aria-label={twitchOpen ? 'Close Twitch stream' : 'Open Twitch stream'}
            title={twitchOpen ? 'Close Twitch' : 'Open Twitch'}
            style={twitchOpen ? { color: '#9146ff' } : {}}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill={twitchOpen ? '#9146ff' : 'none'} stroke={twitchOpen ? '#9146ff' : 'currentColor'} strokeWidth="1.5">
              <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z" />
            </svg>
          </button>

          <button
            type="button"
            className={`navbar-icon-btn ${chatOpen ? 'navbar-icon-btn--active' : ''}`}
            onClick={onToggleChat}
            aria-label={chatOpen ? 'Close chat' : 'Open chat'}
            title={chatOpen ? 'Close chat' : 'Open chat'}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" fill={chatOpen ? 'currentColor' : 'none'} />
            </svg>
          </button>

          <div className="navbar-music-wrap"
            onMouseEnter={() => setShowVolumeSlider(true)}
            onMouseLeave={() => setShowVolumeSlider(false)}
          >
            <button
              type="button"
              className="navbar-icon-btn"
              onClick={onToggleMusic}
              aria-label={musicPlaying ? 'Mute music' : 'Play music'}
              title={musicPlaying ? 'Mute music' : 'Play music'}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {musicPlaying ? (
                  <>
                    <path d="M9 18V5l12-2v13" />
                    <circle cx="6" cy="18" r="3" fill="currentColor" />
                    <circle cx="18" cy="16" r="3" fill="currentColor" />
                  </>
                ) : (
                  <>
                    <path d="M9 18V5l12-2v13" />
                    <circle cx="6" cy="18" r="3" />
                    <circle cx="18" cy="16" r="3" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </>
                )}
              </svg>
            </button>
            {showVolumeSlider && (
              <div className="navbar-volume-popup">
                <svg className="navbar-volume-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" />
                  <path d="M15.54 8.46a5 5 0 010 7.07" />
                </svg>
                <input
                  type="range"
                  className="navbar-volume-slider"
                  min="0"
                  max="1"
                  step="0.05"
                  value={musicVolume ?? 0.5}
                  onChange={(e) => onVolumeChange?.(Number(e.target.value))}
                  aria-label="Music volume"
                />
                <span className="navbar-volume-label">{Math.round((musicVolume ?? 0.5) * 100)}%</span>
              </div>
            )}
          </div>

          <button
            type="button"
            className="navbar-icon-btn"
            onClick={onToggleGlobe}
            aria-label={useGlobe ? 'Switch to 2D map' : 'Switch to 3D globe'}
            title={useGlobe ? 'Switch to 2D' : 'Switch to 3D'}
          >
            <span className="navbar-icon-btn-label">{useGlobe ? '3D' : '2D'}</span>
          </button>

          <button
            type="button"
            className="navbar-icon-btn"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {isFullscreen ? (
                <>
                  <polyline points="4 14 8 14 8 18" />
                  <polyline points="20 10 16 10 16 6" />
                  <polyline points="14 4 14 8 18 8" />
                  <polyline points="10 20 10 16 6 16" />
                </>
              ) : (
                <>
                  <polyline points="15 3 21 3 21 9" />
                  <polyline points="9 21 3 21 3 15" />
                  <polyline points="21 3 14 10" />
                  <polyline points="3 21 10 14" />
                </>
              )}
            </svg>
          </button>

          {/* Theme selector dropdown */}
          <div
            className="theme-selector"
            onMouseEnter={() => setShowThemeMenu(true)}
            onMouseLeave={() => setShowThemeMenu(false)}
          >
            <button
              type="button"
              className="theme-selector-btn"
              onClick={onToggleTheme}
              aria-label="Change theme"
              title={currentTheme ? currentTheme.label : 'Theme'}
            >
              <span
                className="theme-option-swatch"
                style={{ background: currentTheme?.swatch || '#00d4ff' }}
              />
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
              </svg>
            </button>
            {showThemeMenu && themes.length > 0 && (
              <div className="theme-selector-dropdown">
                {themes.map(t => (
                  <button
                    key={t.id}
                    type="button"
                    className={`theme-option ${theme === t.id ? 'active' : ''}`}
                    onClick={() => {
                      onSetTheme(t.id);
                      setShowThemeMenu(false);
                    }}
                  >
                    <span className="theme-option-swatch" style={{ background: t.swatch }} />
                    {t.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      <button
        type="button"
        className="navbar-handle"
        onClick={onToggleCollapse}
        aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          {collapsed ? (
            <polyline points="6 9 12 15 18 9" />
          ) : (
            <polyline points="6 15 12 9 18 15" />
          )}
        </svg>
      </button>
    </div>
  );
});

const LEGAL_LINKS = {
  'Privacy Policy': 'privacy',
  'Terms of Use': 'terms',
};

export function PagePanel({ pageId, onClose, onNavigate }) {
  const page = NAV_PAGES.find((entry) => entry.id === pageId);
  if (!page) return null;

  return (
    <aside className="page-panel" role="dialog" aria-label={page.label}>
      <div className="page-panel-header">
        <div>
          <div className="page-panel-title">{page.label}</div>
          <div className="page-panel-subtitle">{page.summary}</div>
        </div>
        <button type="button" className="page-panel-close" onClick={onClose} aria-label="Close">
          x
        </button>
      </div>
      <div className="page-panel-body">
        {page.sections.map((section) => (
          <div key={section.title} className="page-panel-section">
            <div className="page-panel-section-title">{section.title}</div>
            <ul className="page-panel-list">
              {section.items.map((item) => {
                const linkTarget = LEGAL_LINKS[item];
                if (linkTarget && onNavigate) {
                  return (
                    <li key={item}>
                      <button
                        type="button"
                        className="page-panel-link"
                        onClick={() => { onClose(); onNavigate(linkTarget); }}
                      >
                        {item}
                      </button>
                    </li>
                  );
                }
                return <li key={item}>{item}</li>;
              })}
            </ul>
          </div>
        ))}
      </div>
    </aside>
  );
}

export default Navbar;
