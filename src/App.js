import './App.css';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Route, Routes, useNavigate } from 'react-router-dom';

import Button from './Components/Button';
import Terminal from './Components/Terminal';
import CrtControls from './Components/CrtControls';
import TypewriterGroup, { useTypewriterGroup } from './Components/TypewriterGroup';
import TypewriterText from './Components/TypewriterText';
import Home from './pages/Home';
import Education from './pages/Education';
import Experience from './pages/Experience';
import Projects from './pages/Projects';
import Contact from './pages/Contact';

import { useAssetPreloader } from './hooks/useAssetPreloader';
import { useCrtBounds } from './hooks/useCrtBounds';
import { useKeyboardMenu } from './hooks/useKeyboardMenu';
import {
  isSoundEnabled,
  playNavClick,
  registerAudioUnlock,
  setSoundEnabled,
  subscribeSound,
} from './utils/soundEngine';

const THEME_STORAGE_KEY = 'crt_theme';
const SCANLINES_STORAGE_KEY = 'crt_scanlines_enabled';

/**
 * Safely reads a string setting from localStorage with a fallback value.
 */
function readStoredString(key, fallback) {
  try {
    return window.localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

/**
 * Safely reads a boolean setting from localStorage with a fallback value.
 */
function readStoredBool(key, fallback) {
  try {
    const val = window.localStorage.getItem(key);
    return val === null ? fallback : val === 'true';
  } catch {
    return fallback;
  }
}

/**
 * Inner main menu body wrapped inside TypewriterGroup so menu options reveal
 * sequentially on load or when returning via NEXT/BACK, with click-to-complete.
 */
function MainMenuContent({
  menuItems,
  selectedIndex,
  terminalFocused,
  navigate,
  theme,
  sfxEnabled,
  scanlinesEnabled,
  onThemeChange,
  onSfxChange,
  onScanlinesChange,
}) {
  const group = useTypewriterGroup();

  return (
    <div
      className="crt-main-view"
      onClick={(e) => {
        // Allow clicking empty space inside the main menu to finish typing immediately
        const tag = e.target?.tagName;
        if (tag !== 'BUTTON' && tag !== 'INPUT') {
          group?.triggerSkipAll();
        }
      }}
    >
      <div className="menu-container" role="navigation" aria-label="Main portfolio menu">
        {menuItems.map((item, idx) => (
          <Button
            key={item.path}
            className="menu-Button"
            aria-label={item.label}
            active={!terminalFocused && selectedIndex === idx}
            onClick={() => navigate(item.path, { state: { from: '/' } })}
          >
            <TypewriterText step={idx} text={item.label} speedMs={12} />
          </Button>
        ))}
      </div>

      <hr className="screen-divider" />

      <Terminal
        theme={theme}
        sfxEnabled={sfxEnabled}
        scanlinesEnabled={scanlinesEnabled}
        onThemeChange={onThemeChange}
        onSfxChange={onSfxChange}
        onScanlinesChange={onScanlinesChange}
      />
    </div>
  );
}

/**
 * Renders the root CRT main menu (keyboard & pointer navigable) above the CLI terminal.
 */
function MainMenu({
  isMobileFrame,
  theme,
  sfxEnabled,
  scanlinesEnabled,
  onThemeChange,
  onSfxChange,
  onScanlinesChange,
}) {
  const navigate = useNavigate();
  const [terminalFocused, setTerminalFocused] = useState(false);

  const menuItems = useMemo(
    () => [
      { label: '>> Home', path: '/home' },
      { label: '>> Education', path: '/education' },
      { label: '>> Experience', path: '/experience' },
      { label: '>> Projects', path: '/projects' },
      { label: '>> Contact', path: '/contact' },
    ],
    []
  );

  // Track whether the terminal <input> currently holds focus so menu selection
  // stays visually out of the way while typing CLI commands
  useEffect(() => {
    function handleFocusChange() {
      const activeEl = document.activeElement;
      setTerminalFocused(Boolean(activeEl && activeEl.classList?.contains('terminal-input')));
    }

    function handleSlashShortcut(e) {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === '/') {
        e.preventDefault();
        document.querySelector('.terminal-input')?.focus();
      }
    }

    document.addEventListener('focusin', handleFocusChange);
    document.addEventListener('focusout', handleFocusChange);
    window.addEventListener('keydown', handleSlashShortcut);
    return () => {
      document.removeEventListener('focusin', handleFocusChange);
      document.removeEventListener('focusout', handleFocusChange);
      window.removeEventListener('keydown', handleSlashShortcut);
    };
  }, []);

  // Navigate to the highlighted route when Enter is pressed in keyboard menu mode
  const handleSelect = useCallback(
    (idx) => {
      const target = menuItems[idx];
      if (!target) return;
      playNavClick();
      navigate(target.path, { state: { from: '/' } });
    },
    [menuItems, navigate]
  );

  const { selectedIndex } = useKeyboardMenu({
    itemCount: menuItems.length,
    onSelect: handleSelect,
    active: !terminalFocused,
    initialIndex: isMobileFrame ? -1 : 0,
  });

  return (
    <TypewriterGroup key="main-menu">
      <MainMenuContent
        menuItems={menuItems}
        selectedIndex={selectedIndex}
        terminalFocused={terminalFocused}
        navigate={navigate}
        theme={theme}
        sfxEnabled={sfxEnabled}
        scanlinesEnabled={scanlinesEnabled}
        onThemeChange={onThemeChange}
        onSfxChange={onSfxChange}
        onScanlinesChange={onScanlinesChange}
      />
    </TypewriterGroup>
  );
}

function App() {
  const publicUrl = process.env.PUBLIC_URL || '';

  // Wait for critical background artwork and DotGothic16 font before revealing the monitor
  const { ready, bgSrc } = useAssetPreloader(publicUrl);
  const bgRef = useRef(null);

  // Compute desktop CRT cutout coordinates as CSS variables, or switch to mobile frame
  const { isMobileFrame, crtVars, updateBounds } = useCrtBounds(bgRef, ready);

  const [theme, setTheme] = useState(() => readStoredString(THEME_STORAGE_KEY, 'green'));
  const [scanlinesEnabled, setScanlinesEnabled] = useState(() =>
    readStoredBool(SCANLINES_STORAGE_KEY, true)
  );
  const [sfxEnabled, setSfxEnabled] = useState(isSoundEnabled);

  // Unlock Web Audio on first user interaction and keep React state synced with soundEngine
  useEffect(() => {
    registerAudioUnlock();
    return subscribeSound(setSfxEnabled);
  }, []);

  // Persist phosphor color theme ('green' | 'amber')
  const handleThemeChange = useCallback((nextTheme) => {
    setTheme(nextTheme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Persist scanline visibility toggle
  const handleScanlinesChange = useCallback((nextVal) => {
    setScanlinesEnabled(nextVal);
    try {
      window.localStorage.setItem(SCANLINES_STORAGE_KEY, String(nextVal));
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Persist mechanical SFX mute/unmute toggle
  const handleSfxChange = useCallback((nextVal) => {
    setSoundEnabled(nextVal);
  }, []);

  // Synchronized boot gate shown while background artwork and fonts load
  if (!ready) {
    return (
      <div className="App">
        <div className="boot-screen" data-crt-theme={theme} role="status" aria-live="polite">
          <p className="boot-screen__title">&gt;&gt; BOOTING TERMINAL...</p>
          <p className="boot-screen__sub">INITIALIZING CRT DISPLAY &amp; PHOSPHOR FONTS</p>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <header className="App-header">
        <div
          className={`content-box${isMobileFrame ? ' content-box--mobile' : ''}`}
          data-crt-theme={theme}
          style={isMobileFrame ? undefined : crtVars}
        >
          {/* Background desk/monitor artwork (WebP with PNG fallback) */}
          <picture>
            <source srcSet={`${publicUrl}/background.webp`} type="image/webp" />
            <img
              ref={bgRef}
              className="bg-image"
              src={bgSrc}
              alt="Retro CRT monitor workstation"
              onLoad={updateBounds}
            />
          </picture>

          {/* Persistent CRT glass container: holds both the black screen backdrop
              and scanline overlay at exact matching dimensions & corner radius */}
          <div className={`crt-monitor-glass${isMobileFrame ? ' crt-monitor-glass--mobile' : ''}`}>
            <main className={`crt-screen${isMobileFrame ? ' crt-screen--mobile' : ''}`}>
              <Routes>
                <Route
                  path="/"
                  element={
                    <MainMenu
                      isMobileFrame={isMobileFrame}
                      theme={theme}
                      sfxEnabled={sfxEnabled}
                      scanlinesEnabled={scanlinesEnabled}
                      onThemeChange={handleThemeChange}
                      onSfxChange={handleSfxChange}
                      onScanlinesChange={handleScanlinesChange}
                    />
                  }
                />
                <Route path="/home" element={<Home />} />
                <Route path="/education" element={<Education />} />
                <Route path="/experience" element={<Experience />} />
                <Route path="/projects" element={<Projects />} />
                <Route path="/contact" element={<Contact />} />
                <Route
                  path="*"
                  element={
                    <MainMenu
                      isMobileFrame={isMobileFrame}
                      theme={theme}
                      sfxEnabled={sfxEnabled}
                      scanlinesEnabled={scanlinesEnabled}
                      onThemeChange={handleThemeChange}
                      onSfxChange={handleSfxChange}
                      onScanlinesChange={handleScanlinesChange}
                    />
                  }
                />
              </Routes>

              <CrtControls
                sfxEnabled={sfxEnabled}
                onToggleSfx={() => handleSfxChange(!sfxEnabled)}
                scanlinesEnabled={scanlinesEnabled}
                onToggleScanlines={() => handleScanlinesChange(!scanlinesEnabled)}
                theme={theme}
                onToggleTheme={() => handleThemeChange(theme === 'amber' ? 'green' : 'amber')}
              />
            </main>

            {/* CSS scanlines & vignette clipped inside .crt-monitor-glass */}
            {scanlinesEnabled && <div className="crt-scanlines-layer" aria-hidden="true" />}
          </div>
        </div>
      </header>
    </div>
  );
}

export default App;
