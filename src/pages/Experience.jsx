import React, { useCallback, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ScreenLayout from '../Components/ScreenLayout';
import Button from '../Components/Button';
import TypewriterText from '../Components/TypewriterText';
import { useKeyboardMenu } from '../hooks/useKeyboardMenu';

// Resume experience entries displayed in the sub-menu and expanded detail views
const EXPERIENCES = [
  {
    id: 'curtin',
    menuLabel: '>> Software Engineering Intern @ Curtin University',
    heading: '>> CURTIN UNIVERSITY -- CURTIN HEALTH PROJECT',
    company: 'Curtin University (Curtin Health Project)',
    location: 'Perth, WA',
    role: 'Software Engineering Intern',
    duration: '06/2024 - 12/2024',
    logo: '/curtin-university-logo.png',
    logoAlt: 'Curtin University Logo',
    highlights: [
      'Led development as Product Owner for a healthcare research tool, ensuring alignment between technical implementation and clinical stakeholder requirements.',
      'Designed a secure backend system to manage sensitive medical test results, diagnostic imagery, and hierarchical user roles for researchers at Curtin University.',
      'Implemented a lightweight, robust API in Go using the Gin framework and managed data persistence via PostgreSQL and PgAdmin, containerised with Docker.',
    ],
  },
  {
    id: 'cenmetrix',
    menuLabel: '>> Software Engineering Intern @ Cenmetrix',
    heading: '>> CENMETRIX (BIOMETRIC & IOT SOLUTIONS)',
    company: 'Cenmetrix (Biometric & IoT Solutions)',
    location: 'Colombo, Sri Lanka',
    role: 'Software Engineering Intern',
    duration: '06/2018 - 07/2018',
    logo: '/cenmetrix-logo.png',
    logoAlt: 'Cenmetrix Logo',
    highlights: [
      'Collaborated with the software team to debug and refine client-facing applications for biometric and RFID infrastructure.',
      'Contributed to technical demonstrations, articulating software capabilities to potential partners to support the sales pipeline.',
      'Participated in project scope refinement and team discussions to enhance the quality of software deliverables.',
    ],
  },
];

/**
 * Experience section: lists professional internships and expands into role details,
 * revealing every menu item, metadata field, and bullet sequentially via TypewriterText.
 */
export default function Experience() {
  const [view, setView] = useState('menu');
  const navigate = useNavigate();
  const location = useLocation();

  const activeJob = useMemo(
    () => EXPERIENCES.find((item) => item.id === view) || null,
    [view]
  );

  // Open the highlighted experience entry when Enter is pressed on the list
  const handleSelect = useCallback((idx) => {
    const job = EXPERIENCES[idx];
    if (job) {
      setView(job.id);
    }
  }, []);

  // Escape steps back from job details -> experience menu -> previous route
  const handleBack = useCallback(() => {
    if (view !== 'menu') {
      setView('menu');
    } else {
      navigate(location.state?.from || '/');
    }
  }, [view, navigate, location.state]);

  const { selectedIndex } = useKeyboardMenu({
    itemCount: view === 'menu' ? EXPERIENCES.length : 0,
    onSelect: handleSelect,
    onBack: handleBack,
    active: true,
  });

  return (
    <ScreenLayout groupKey={`experience-${view}`} bodyStyle={{ fontSize: '0.82em', textAlign: 'left' }}>
      {view === 'menu' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8em' }}>
          <TypewriterText
            as="h1"
            step={0}
            text=">> EXPERIENCE"
            speedMs={16}
            style={{ fontSize: '1.5em' }}
          />
          {EXPERIENCES.map((job, idx) => (
            <Button
              key={job.id}
              className="menu-Button"
              aria-label={job.menuLabel}
              active={selectedIndex === idx}
              onClick={() => setView(job.id)}
            >
              <TypewriterText step={idx + 1} text={job.menuLabel} speedMs={11} />
            </Button>
          ))}
        </div>
      )}

      {activeJob && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25em' }}>
          <Button
            className="menu-Button"
            aria-label=">> BACK TO EXPERIENCE"
            onClick={() => setView('menu')}
          >
            <TypewriterText step={0} text=">> BACK TO EXPERIENCE" speedMs={10} />
          </Button>
          <hr className="screen-divider" />
          <TypewriterText
            as="h1"
            step={1}
            text={activeJob.heading}
            speedMs={13}
            style={{ fontSize: '1.25em', marginBottom: '0.25em' }}
          />
          <div style={{ display: 'flex', flexDirection: 'row', gap: '1em', width: '100%', alignItems: 'flex-start' }}>
            <div
              style={{
                flex: 1,
                display: 'grid',
                gridTemplateColumns: 'auto 1fr',
                gap: '0.28em 0.5em',
                alignContent: 'start',
                alignItems: 'start',
                textAlign: 'left',
              }}
            >
              <p><strong><TypewriterText step={2} text="Company:" speedMs={10} /></strong></p>
              <p><TypewriterText step={3} text={activeJob.company} speedMs={10} /></p>

              <p><strong><TypewriterText step={4} text="Location:" speedMs={10} /></strong></p>
              <p><TypewriterText step={5} text={activeJob.location} speedMs={10} /></p>

              <p><strong><TypewriterText step={6} text="Role:" speedMs={10} /></strong></p>
              <p><TypewriterText step={7} text={activeJob.role} speedMs={10} /></p>

              <p><strong><TypewriterText step={8} text="Duration:" speedMs={10} /></strong></p>
              <p><TypewriterText step={9} text={activeJob.duration} speedMs={10} /></p>
            </div>
            <img
              src={`${process.env.PUBLIC_URL}${activeJob.logo}`}
              alt={activeJob.logoAlt}
              style={{
                width: '30%',
                maxWidth: '115px',
                padding: '0.35em',
                backgroundColor: '#ffffff',
                border: '2px solid var(--crt-accent)',
                boxShadow: '0 0 8px var(--crt-accent-glow)',
                flexShrink: 0,
              }}
            />
          </div>
          <p style={{ marginTop: '0.45em' }}>
            <strong><TypewriterText step={10} text="Highlights:" speedMs={10} /></strong>
          </p>
          <ul style={{ marginTop: '0.25em', paddingLeft: '1.2em', display: 'flex', flexDirection: 'column', gap: '0.35em', lineHeight: 1.45 }}>
            {activeJob.highlights.map((bullet, idx) => (
              <li key={idx}>
                <TypewriterText step={11 + idx} text={bullet} speedMs={7} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </ScreenLayout>
  );
}
