import { useEffect, useState } from 'react';

const FONT_TIMEOUT_MS = 2500;

/**
 * Loads an image URL and awaits bitmap decode so naturalWidth/naturalHeight
 * are guaranteed ready before layout math runs.
 */
function loadImageDecoded(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(() => resolve(src)).catch(() => resolve(src));
      } else {
        resolve(src);
      }
    };
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

/**
 * Waits for the specified CSS font face, capped by a timeout so slow or
 * offline Google Fonts requests fall back to FixedsysCustomFont without hanging.
 */
function loadFontWithTimeout(fontDescriptor, timeoutMs) {
  if (typeof document === 'undefined' || !document.fonts || typeof document.fonts.load !== 'function') {
    return Promise.resolve();
  }
  const fontPromise = document.fonts.load(fontDescriptor).catch(() => {});
  const timeoutPromise = new Promise((resolve) => setTimeout(resolve, timeoutMs));
  return Promise.race([fontPromise, timeoutPromise]);
}

/**
 * Coordinates critical visual assets (WebP background with PNG fallback)
 * and Google Font loading before revealing the CRT monitor and terminal UI.
 */
export function useAssetPreloader(publicUrl = '') {
  const webpSrc = `${publicUrl}/background.webp`;
  const pngSrc = `${publicUrl}/background.png`;

  const [state, setState] = useState({
    ready: false,
    bgSrc: webpSrc,
  });

  useEffect(() => {
    let cancelled = false;

    async function preload() {
      let resolvedBg = webpSrc;
      try {
        // Prefer the compressed WebP asset; fall back to PNG if unsupported/missing
        resolvedBg = await loadImageDecoded(webpSrc);
      } catch {
        try {
          resolvedBg = await loadImageDecoded(pngSrc);
        } catch {
          resolvedBg = pngSrc;
        }
      }

      // Wait for DotGothic16 (up to 2.5s) to prevent font-swap layout shifts inside the CRT
      await loadFontWithTimeout('1em DotGothic16', FONT_TIMEOUT_MS);

      if (!cancelled) {
        setState({ ready: true, bgSrc: resolvedBg });
      }
    }

    preload();
    return () => {
      cancelled = true;
    };
  }, [webpSrc, pngSrc]);

  return state;
}
