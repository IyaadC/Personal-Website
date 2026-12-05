import { useCallback, useEffect, useState } from 'react';

/**
 * Normalized CRT screen cutout coordinates within the 16:9 background artwork.
 * Values represent fractions of the natural image width and height.
 */
export const CRT_SCREEN_RECT = {
  left: 0.328,
  top: 0.184,
  right: 0.675,
  bottom: 0.626,
};

/**
 * Desktop zoom multiplier & anchor point matching `.bg-image` transform in App.css.
 * Anchoring around (50%, 26%) keeps the top of the monitor bezel comfortably visible
 * while enlarging the CRT terminal and keeping the power switch in view.
 */
export const DESKTOP_BG_ZOOM = 1.22;
export const DESKTOP_ZOOM_ORIGIN = { x: 0.5, y: 0.26 };

// Switch to the dedicated full-viewport mobile CRT frame on narrow or portrait screens
const MOBILE_MEDIA_QUERY = '(max-width: 767px), (orientation: portrait)';

/**
 * Evaluates whether the current viewport matches the mobile/portrait CRT frame layout.
 */
function checkMobileFrame() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return Boolean(window.matchMedia(MOBILE_MEDIA_QUERY)?.matches);
}

/**
 * Computes the projected CRT cutout bounds as CSS custom properties for a single
 * persistent .crt-monitor-glass container, and switches to a dedicated mobile frame
 * on narrow or portrait viewports.
 */
export function useCrtBounds(bgRef, ready = true) {
  const [isMobileFrame, setIsMobileFrame] = useState(checkMobileFrame);
  const [crtVars, setCrtVars] = useState({});

  const updateBounds = useCallback(() => {
    const mobile = checkMobileFrame();
    setIsMobileFrame(mobile);

    // On mobile/portrait, CSS handles the compact CRT frame directly without image projection
    if (mobile) {
      return;
    }

    const img = bgRef.current;
    if (!img || !img.naturalWidth || !img.naturalHeight) return;

    // Natural pixel dimensions of the underlying background artwork (e.g. 2560x1440)
    const naturalW = img.naturalWidth;
    const naturalH = img.naturalHeight;
    // Current rendered element dimensions (tracks window resizing)
    const containerW = img.clientWidth;
    const containerH = img.clientHeight;
    if (!containerW || !containerH) return;

    // 1. Replicate CSS `object-fit: cover` math inside the unzoomed image container
    const baseScale = Math.max(containerW / naturalW, containerH / naturalH);
    const baseRenderedW = naturalW * baseScale;
    const baseRenderedH = naturalH * baseScale;
    const baseOffsetX = (containerW - baseRenderedW) / 2;
    const baseOffsetY = (containerH - baseRenderedH) / 2;

    const baseLeft = baseOffsetX + baseRenderedW * CRT_SCREEN_RECT.left;
    const baseTop = baseOffsetY + baseRenderedH * CRT_SCREEN_RECT.top;
    const baseWidth = baseRenderedW * (CRT_SCREEN_RECT.right - CRT_SCREEN_RECT.left);
    const baseHeight = baseRenderedH * (CRT_SCREEN_RECT.bottom - CRT_SCREEN_RECT.top);

    // 2. Apply the same CSS `transform: scale(DESKTOP_BG_ZOOM)` around DESKTOP_ZOOM_ORIGIN
    const originX = containerW * DESKTOP_ZOOM_ORIGIN.x;
    const originY = containerH * DESKTOP_ZOOM_ORIGIN.y;

    const left = Math.round(originX + (baseLeft - originX) * DESKTOP_BG_ZOOM);
    const top = Math.round(originY + (baseTop - originY) * DESKTOP_BG_ZOOM);
    const width = Math.round(baseWidth * DESKTOP_BG_ZOOM);
    const height = Math.round(baseHeight * DESKTOP_BG_ZOOM);

    // Scale typography proportionally to the zoomed CRT monitor width
    // (0.032 keeps text readable while fitting more terminal output inside the enlarged screen)
    const fontSize = (width * 0.032).toFixed(2);

    setCrtVars((prev) => {
      if (
        prev['--crt-left'] === `${left}px` &&
        prev['--crt-top'] === `${top}px` &&
        prev['--crt-width'] === `${width}px` &&
        prev['--crt-height'] === `${height}px` &&
        prev['--crt-font'] === `${fontSize}px` &&
        prev['--bg-zoom'] === String(DESKTOP_BG_ZOOM)
      ) {
        return prev;
      }
      return {
        '--crt-left': `${left}px`,
        '--crt-top': `${top}px`,
        '--crt-width': `${width}px`,
        '--crt-height': `${height}px`,
        '--crt-font': `${fontSize}px`,
        '--bg-zoom': String(DESKTOP_BG_ZOOM),
      };
    });
  }, [bgRef]);

  useEffect(() => {
    if (!ready) return undefined;

    updateBounds();

    // Observe size changes on the background image element and viewport
    const img = bgRef.current;
    let ro = null;
    if (img && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateBounds);
      ro.observe(img);
    }

    const mql = typeof window.matchMedia === 'function' ? window.matchMedia(MOBILE_MEDIA_QUERY) : null;
    if (mql && typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', updateBounds);
    }

    window.addEventListener('resize', updateBounds);

    return () => {
      if (ro) ro.disconnect();
      if (mql && typeof mql.removeEventListener === 'function') {
        mql.removeEventListener('change', updateBounds);
      }
      window.removeEventListener('resize', updateBounds);
    };
  }, [bgRef, ready, updateBounds]);

  return { isMobileFrame, crtVars, updateBounds };
}
