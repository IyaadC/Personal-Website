import React from 'react';
import { playHoverClick, playNavClick } from '../utils/soundEngine';

/**
 * Reusable CRT menu button with mechanical click/hover audio and optional
 * active keyboard-selection highlight. Accepts either `text` or custom `children`.
 */
export default function Button({
  text,
  children,
  onClick,
  onMouseEnter,
  className = 'menu-Button',
  active = false,
  ...rest
}) {
  const combinedClass = active ? `${className} menu-Button--active` : className;

  return (
    <button
      type="button"
      className={combinedClass}
      aria-label={rest['aria-label'] || text}
      onMouseEnter={(e) => {
        playHoverClick();
        onMouseEnter?.(e);
      }}
      onClick={(e) => {
        playNavClick();
        onClick?.(e);
      }}
      {...rest}
    >
      {children ?? text}
    </button>
  );
}
