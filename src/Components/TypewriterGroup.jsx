import React, { createContext, useCallback, useContext, useState } from 'react';

const TypewriterGroupContext = createContext(null);

/**
 * Coordinates a trailing sequence of TypewriterText items so each step begins
 * immediately after the previous one finishes, and supports skipping the entire
 * sequence at once on click or keyboard skip.
 */
export default function TypewriterGroup({ children }) {
  const [activeStep, setActiveStep] = useState(0);
  const [skipAll, setSkipAll] = useState(false);

  // Advances to the next step in the sequence when the current step finishes
  const advanceFromStep = useCallback((stepIndex) => {
    setActiveStep((prev) => (prev <= stepIndex ? stepIndex + 1 : prev));
  }, []);

  // Immediately reveals all remaining steps in the group
  const triggerSkipAll = useCallback(() => {
    setSkipAll(true);
  }, []);

  return (
    <TypewriterGroupContext.Provider
      value={{ activeStep, skipAll, advanceFromStep, triggerSkipAll }}
    >
      {children}
    </TypewriterGroupContext.Provider>
  );
}

/**
 * Returns the surrounding TypewriterGroup context, or null when used standalone.
 */
export function useTypewriterGroup() {
  return useContext(TypewriterGroupContext);
}
