import React from 'react';
import { playHoverClick, playNavClick } from '../utils/soundEngine';

/**
 * Compact CRT display & audio control strip mounted at the bottom of the terminal screen.
 * Provides instant toggles for mechanical SFX, CSS scanlines, and Green/Amber phosphor themes.
 */
export default function CrtControls({
  sfxEnabled,
  onToggleSfx,
  scanlinesEnabled,
  onToggleScanlines,
  theme,
  onToggleTheme,
}) {
  return (
    <div className="crt-controls-bar" aria-label="CRT display and audio controls">
      <div className="crt-controls-group">
        <button
          type="button"
          className="crt-control-btn"
          onMouseEnter={() => playHoverClick()}
          onClick={() => {
            playNavClick();
            onToggleSfx();
          }}
        >
          [SFX: {sfxEnabled ? 'ON' : 'OFF'}]
        </button>
        <button
          type="button"
          className="crt-control-btn"
          onMouseEnter={() => playHoverClick()}
          onClick={() => {
            playNavClick();
            onToggleScanlines();
          }}
        >
          [SCANLINES: {scanlinesEnabled ? 'ON' : 'OFF'}]
        </button>
        <button
          type="button"
          className="crt-control-btn"
          onMouseEnter={() => playHoverClick()}
          onClick={() => {
            playNavClick();
            onToggleTheme();
          }}
        >
          [THEME: {theme === 'amber' ? 'AMBER' : 'GREEN'}]
        </button>
      </div>
      <span style={{ opacity: 0.72, whiteSpace: 'nowrap' }}>↑↓ • ENTER/BKSP</span>
    </div>
  );
}
