import React, { useCallback, useEffect } from 'react';
import { useTypewriter } from '../hooks/useTypewriter';
import { useTypewriterGroup } from './TypewriterGroup';

/**
 * Renders text with a smooth requestAnimationFrame typewriter reveal.
 * When placed inside a <TypewriterGroup> with a numeric `step`, lines type
 * sequentially one after another with a trailing block cursor.
 */
export default function TypewriterText({
  text,
  speedMs = 14,
  enabled = true,
  sound = true,
  showCursor = false,
  step,
  as: Component = 'span',
  className,
  style,
  onComplete,
}) {
  const group = useTypewriterGroup();

  // Determine whether this line should hold, animate, or skip via group state
  const hasStep = Boolean(group && typeof step === 'number');
  const isStepPending = hasStep && !group.skipAll && group.activeStep < step;
  const isStepActive = hasStep && !group.skipAll && group.activeStep === step;
  const shouldAnimate = enabled && !(group && group.skipAll);

  const handleStepComplete = useCallback(() => {
    if (hasStep) {
      group.advanceFromStep(step);
    }
    onComplete?.();
  }, [hasStep, group, step, onComplete]);

  const { displayedText, isComplete, completeNow } = useTypewriter(text, {
    speedMs,
    started: !isStepPending,
    enabled: shouldAnimate,
    sound,
    onComplete: handleStepComplete,
  });

  // If the user skips the group mid-sequence, snap this step immediately
  useEffect(() => {
    if (group?.skipAll && !isComplete) {
      completeNow();
    }
  }, [group?.skipAll, isComplete, completeNow]);

  // Allow Space (when not focused on an interactive control) to finish typing
  // without colliding with Enter (select) or Escape (back) in useKeyboardMenu
  useEffect(() => {
    if (isComplete || isStepPending) return undefined;

    function handleSkipKey(e) {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'A') return;
      if (e.key === ' ') {
        e.preventDefault();
        if (group) {
          group.triggerSkipAll();
        } else {
          completeNow();
        }
      }
    }

    window.addEventListener('keydown', handleSkipKey);
    return () => window.removeEventListener('keydown', handleSkipKey);
  }, [isComplete, isStepPending, completeNow, group]);

  // Keep the cursor visible only on the line currently being typed
  const renderCursor = (showCursor || isStepActive) && !isComplete && !isStepPending;

  return (
    <Component
      className={className}
      style={style}
      onClick={() => {
        if (!isComplete) {
          if (group) {
            group.triggerSkipAll();
          } else {
            completeNow();
          }
        }
      }}
      title={!isComplete ? 'Click to complete text' : undefined}
    >
      {displayedText}
      {renderCursor && <span className="typewriter-cursor">█</span>}
    </Component>
  );
}
