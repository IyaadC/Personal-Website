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

    // On mobile/portrait, CSS handles the 94vw x 88dvh frame directly without image projection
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

    // Replicate CSS `object-fit: cover` math to locate the scaled image inside the viewport
    const scale = Math.max(containerW / naturalW, containerH / naturalH);
    const renderedW = naturalW * scale;
    const renderedH = naturalH * scale;
    const offsetX = (containerW - renderedW) / 2;
    const offsetY = (containerH - renderedH) / 2;

    // Project normalized CRT cutout bounds onto the rendered image coordinates
    const left = Math.round(offsetX + renderedW * CRT_SCREEN_RECT.left);
    const top = Math.round(offsetY + renderedH * CRT_SCREEN_RECT.top);
    const width = Math.round(renderedW * (CRT_SCREEN_RECT.right - CRT_SCREEN_RECT.left));
    const height = Math.round(renderedH * (CRT_SCREEN_RECT.bottom - CRT_SCREEN_RECT.top));

    // Scale typography proportionally to the projected CRT monitor width
    const fontSize = (width * 0.038).toFixed(2);

    setCrtVars((prev) => {
      if (
        prev['--crt-left'] === `${left}px` &&
        prev['--crt-top'] === `${top}px` &&
        prev['--crt-width'] === `${width}px` &&
        prev['--crt-height'] === `${height}px` &&
        prev['--crt-font'] === `${fontSize}px`
      ) {
        return prev;
      }
      return {
        '--crt-left': `${left}px`,
        '--crt-top': `${top}px`,
        '--crt-width': `${width}px`,
        '--crt-height': `${height}px`,
        '--crt-font': `${fontSize}px`,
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
