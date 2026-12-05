import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ScreenLayout from '../Components/ScreenLayout';
import TypewriterText from '../Components/TypewriterText';
import { useKeyboardMenu } from '../hooks/useKeyboardMenu';

/**
 * Education section: renders the Bachelor's degree details directly without
 * requiring an extra sub-menu click, revealed with trailing typewriter steps.
 */
export default function Education() {
  const navigate = useNavigate();
  const location = useLocation();

  // Escape navigates directly back to the previous route (or main menu)
  useKeyboardMenu({
    itemCount: 0,
    onBack: () => navigate(location.state?.from || '/'),
    active: true,
  });

  return (
    <ScreenLayout groupKey="education-direct" bodyStyle={{ fontSize: '0.82em' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3em' }}>
        <TypewriterText
          as="h1"
          step={0}
          text=">> EDUCATION : BACHELOR'S DEGREE"
          speedMs={14}
          style={{ fontSize: '1.35em', marginBottom: '0.35em' }}
        />

        <div style={{ display: 'flex', flexDirection: 'row', gap: '1em', width: '100%', alignItems: 'flex-start' }}>
          {/* Grid aligns field labels on the left and values on the right */}
          <div
            style={{
              flex: 1,
              display: 'grid',
              gridTemplateColumns: 'auto 1fr',
              gap: '0.35em 0.6em',
              alignContent: 'start',
              alignItems: 'start',
              textAlign: 'left',
            }}
          >
            <p><strong><TypewriterText step={1} text="University:" speedMs={10} /></strong></p>
            <p><TypewriterText step={2} text="University of Melbourne" speedMs={10} /></p>

            <p><strong><TypewriterText step={3} text="Degree:" speedMs={10} /></strong></p>
            <p><TypewriterText step={4} text="Bachelor of Science in Computing and Software Systems" speedMs={9} /></p>

            <p><strong><TypewriterText step={5} text="Graduation Date:" speedMs={10} /></strong></p>
            <p><TypewriterText step={6} text="Dec 2025" speedMs={10} /></p>
          </div>

          <img
            src={`${process.env.PUBLIC_URL}/unimelb-logo.png`}
            alt="University of Melbourne Logo"
            style={{
              width: '24%',
              maxWidth: '96px',
              padding: '0.4em',
              border: '2px solid var(--crt-accent)',
              boxShadow: '0 0 8px var(--crt-accent-glow)',
              flexShrink: 0,
            }}
          />
        </div>
      </div>
    </ScreenLayout>
  );
}
