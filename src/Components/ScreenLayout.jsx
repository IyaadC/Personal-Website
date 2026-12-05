import React from 'react';
import BackButton from './BackButton';
import NextButton from './NextButton';
import TypewriterGroup, { useTypewriterGroup } from './TypewriterGroup';

/**
 * Inner scrollable page container that listens for background clicks to complete
 * any active trailing typewriter sequence immediately.
 */
function ScreenPageBody({ children, bodyStyle }) {
  const group = useTypewriterGroup();

  return (
    <div
      className="crt-page-body"
      style={bodyStyle}
      onClick={(e) => {
        // Skip active typewriter reveal when clicking non-interactive screen space or text
        const tag = e.target?.tagName;
        if (tag !== 'BUTTON' && tag !== 'A' && tag !== 'INPUT') {
          group?.triggerSkipAll();
        }
      }}
    >
      {children}
    </div>
  );
}

/**
 * Shared layout wrapper for all CRT subpages.
 * Provides a consistent navigation header bar, glowing divider, scrollable body,
 * and a TypewriterGroup (reset whenever `groupKey` changes, e.g. switching sub-views).
 */
export default function ScreenLayout({ children, onBack, bodyStyle, groupKey = 'root' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, width: '100%' }}>
      <div className="crt-header-bar">
        <BackButton onBack={onBack} />
        <NextButton />
      </div>
      <hr className="screen-divider" />
      <TypewriterGroup key={groupKey}>
        <ScreenPageBody bodyStyle={bodyStyle}>{children}</ScreenPageBody>
      </TypewriterGroup>
    </div>
  );
}
