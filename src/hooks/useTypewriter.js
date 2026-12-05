import { useCallback, useEffect, useRef, useState } from 'react';
import { playKeystroke } from '../utils/soundEngine';

/**
 * Checks whether the user's OS/browser prefers reduced motion.
 */
function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return Boolean(window.matchMedia('(prefers-reduced-motion: reduce)')?.matches);
}

/**
 * requestAnimationFrame-driven typewriter reveal hook with:
 * - `started`: holds at 0 characters while waiting in a TypewriterGroup sequence
 * - `enabled`: when false (or reduced motion), reveals the full text immediately
 * - `completeNow()`: snaps to 100% on user click or skip shortcut
 */
export function useTypewriter(
  text,
  { speedMs = 14, started = true, enabled = true, sound = true, onComplete } = {}
) {
  const safeText = text || '';
  const skipAnimation = !enabled || prefersReducedMotion() || safeText.length === 0;

  const [visibleCount, setVisibleCount] = useState(() => {
    if (!started) return 0;
    return skipAnimation ? safeText.length : 0;
  });

  const rafRef = useRef(null);
  const completedRef = useRef(started && skipAnimation);
  const prevCountRef = useRef(started && skipAnimation ? safeText.length : 0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  /**
   * Cancels any running animation frame and reveals the entire string immediately.
   */
  const completeNow = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setVisibleCount(safeText.length);
    prevCountRef.current = safeText.length;
    if (!completedRef.current) {
      completedRef.current = true;
      onCompleteRef.current?.();
    }
  }, [safeText.length]);

  useEffect(() => {
    // Hold at 0 characters while waiting for an earlier step in the sequence
    if (!started) {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      completedRef.current = false;
      prevCountRef.current = 0;
      setVisibleCount(0);
      return undefined;
    }

    // Reveal immediately if animation is skipped (click-to-skip or reduced motion)
    if (skipAnimation) {
      setVisibleCount(safeText.length);
      prevCountRef.current = safeText.length;
      if (!completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current?.();
      }
      return undefined;
    }

    completedRef.current = false;
    prevCountRef.current = 0;
    setVisibleCount(0);

    const startTime = performance.now();

    // Advance visible character count based on elapsed wall-clock time
    const step = (now) => {
      const elapsed = now - startTime;
      const nextCount = Math.min(safeText.length, Math.floor(elapsed / speedMs));

      if (nextCount > prevCountRef.current) {
        const revealedChar = safeText[nextCount - 1];
        if (sound && revealedChar && revealedChar.trim() !== '') {
          playKeystroke({ key: revealedChar, automated: true });
        }
        prevCountRef.current = nextCount;
        setVisibleCount(nextCount);
      }

      if (nextCount >= safeText.length) {
        rafRef.current = null;
        if (!completedRef.current) {
          completedRef.current = true;
          onCompleteRef.current?.();
        }
        return;
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [safeText, speedMs, started, skipAnimation, sound]);

  return {
    displayedText: started ? safeText.slice(0, visibleCount) : '',
    isComplete: started && visibleCount >= safeText.length,
    completeNow,
  };
}
