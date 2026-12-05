import React, { useCallback, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaGithubSquare, FaGlobe } from 'react-icons/fa';
import ScreenLayout from '../Components/ScreenLayout';
import Button from '../Components/Button';
import TypewriterText from '../Components/TypewriterText';
import { useKeyboardMenu } from '../hooks/useKeyboardMenu';
import { playHoverClick, playNavClick } from '../utils/soundEngine';

// Resume project entries rendered both in the projects list and detail inspector
const PROJECTS = [
  {
    id: 'assignable',
    menuLabel: '>> Assignable -- AI Assignment Breakdown Browser Extension',
    heading: '>> ASSIGNABLE',
    name: 'Assignable -- AI Assignment Breakdown Browser Extension',
    timeframe: '2026 - Present',
    techStack: 'TypeScript, React, Tailwind CSS, Vite, Manifest V3, Gemini & OpenAI APIs',
    linkUrl: 'https://github.com/IyaadC/Assignable-',
    linkLabel: 'VIEW ON GITHUB',
    linkIcon: 'github',
    logo: '/Assignable-logo.png',
    logoAlt: 'Assignable Logo',
    highlights: [
      'Built and published a cross-browser extension (Chrome, Edge and Firefox stores) from a single TypeScript/React codebase that turns assignment briefs into deadlines, prioritised subtasks and time estimates.',
      'Implemented tab capture, region snipping, multi-screenshot stitching and local PDF/.docx parsing, backed by a resilient multi-provider AI client with automatic model fallback across outages and deprecations.',
      'Designed a Side Panel/Sidebar workspace featuring single-task focus mode, AI/manual micro-step breakdowns, a persistent subtask timer and one-click Markdown and .ics calendar export.',
    ],
  },
  {
    id: 'nextgenaiready',
    menuLabel: '>> NextGenAIReady -- AI Courses, Careers & Events Platform',
    heading: '>> NEXTGENAIREADY',
    name: 'NextGenAIReady -- AI Courses, Careers & Events Platform',
    timeframe: '2026 - Present',
    techStack: 'Planned stack: React, Cloudflare Pages, PostgreSQL (Supabase), Stripe',
    linkUrl: 'https://nextgenaiready.com',
    linkLabel: 'NEXTGENAIREADY.COM',
    linkIcon: 'globe',
    highlights: [
      'Why: Founding an advertising platform connecting universities, employers, startups and event organisers so graduates enter work AI-fluent — populated with UK, Australia and Sri Lanka editions, auto-expiring listings, and a tiered Stripe revenue model.',
      'Build: Static launch with IP-based country detection, followed by a backend for advertiser accounts, admin approval, AI-assisted ad screening, a scheduled listing bot and Stripe Checkout.',
      'Challenges: Securing user data with strong encryption, navigating legal and privacy requirements across Australia, Sri Lanka and Singapore, and building an early launch userbase.',
      'Learned: Full-stack development practices in fine detail, and that communication and marketing are essential to unite companies and institutions on one central platform.',
    ],
  },
  {
    id: 'adincabs',
    menuLabel: '>> AdinCabs -- Taxi Digital Advertising Platform',
    heading: '>> ADINCABS',
    name: 'AdinCabs -- Taxi Digital Advertising Platform (Co-founder)',
    timeframe: '2026 - Present',
    techStack: 'Digital Signage, Cloud/Telecom Connectivity, Hardware Prototyping',
    highlights: [
      'Why: Co-founding a "win-win-win" advertising medium linking ad agencies with taxi companies via glare-free, lightweight back-seat displays that update remotely by location and generate revenue for drivers, cab companies and advertisers without being intrusive.',
      'Challenges: Sourcing access to patented display technology and building a working prototype strong enough to pitch.',
      'Learned: Success depends on networking with stakeholders who will endorse the idea, focusing on compelling pitches delivered to senior management at taxi companies and agencies.',
    ],
  },
];

/**
 * Projects section: sequentially types the project list and, when a project is
 * selected, sequentially types its header, metadata, and resume highlights.
 */
export default function Projects() {
  const [view, setView] = useState('menu');
  const navigate = useNavigate();
  const location = useLocation();

  const activeProject = useMemo(
    () => PROJECTS.find((p) => p.id === view) || null,
    [view]
  );

  // Open the highlighted project when Enter is pressed on the projects menu
  const handleSelect = useCallback((idx) => {
    const project = PROJECTS[idx];
    if (project) {
      setView(project.id);
    }
  }, []);

  // Escape steps back from project details -> project list -> previous route
  const handleBack = useCallback(() => {
    if (view !== 'menu') {
      setView('menu');
    } else {
      navigate(location.state?.from || '/');
    }
  }, [view, navigate, location.state]);

  const { selectedIndex } = useKeyboardMenu({
    itemCount: view === 'menu' ? PROJECTS.length : 0,
    onSelect: handleSelect,
    onBack: handleBack,
    active: true,
  });

  return (
    <ScreenLayout groupKey={`projects-${view}`} bodyStyle={{ fontSize: '0.82em', textAlign: 'left' }}>
      {view === 'menu' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8em' }}>
          <TypewriterText
            as="h1"
            step={0}
            text=">> PROJECTS"
            speedMs={16}
            style={{ fontSize: '1.5em' }}
          />
          {PROJECTS.map((project, idx) => (
            <Button
              key={project.id}
              className="menu-Button"
              aria-label={project.menuLabel}
              active={selectedIndex === idx}
              onClick={() => setView(project.id)}
            >
              <TypewriterText step={idx + 1} text={project.menuLabel} speedMs={10} />
            </Button>
          ))}
        </div>
      )}

      {activeProject && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25em' }}>
          <Button
            className="menu-Button"
            aria-label=">> BACK TO PROJECTS"
            onClick={() => setView('menu')}
          >
            <TypewriterText step={0} text=">> BACK TO PROJECTS" speedMs={10} />
          </Button>
          <hr className="screen-divider" />
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.4em',
            }}
          >
            <TypewriterText
              as="h1"
              step={1}
              text={activeProject.heading}
              speedMs={14}
              style={{ fontSize: '1.35em' }}
            />
            {activeProject.linkUrl && (
              <a
                href={activeProject.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="menu-Button"
                style={{ textDecoration: 'none' }}
                onMouseEnter={() => playHoverClick()}
                onClick={playNavClick}
              >
                &gt;&gt; {activeProject.linkIcon === 'globe' ? <FaGlobe /> : <FaGithubSquare />} {activeProject.linkLabel}
              </a>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'row', gap: '1em', width: '100%', alignItems: 'flex-start', marginTop: '0.25em' }}>
            <div
              style={{
                flex: 1,
                display: 'grid',
                gridTemplateColumns: 'auto 1fr',
                gap: '0.3em 0.6em',
                alignContent: 'start',
                alignItems: 'start',
                textAlign: 'left',
              }}
            >
              <p><strong><TypewriterText step={2} text="Name:" speedMs={10} /></strong></p>
              <p><TypewriterText step={3} text={activeProject.name} speedMs={10} /></p>

              <p><strong><TypewriterText step={4} text="Timeline:" speedMs={10} /></strong></p>
              <p><TypewriterText step={5} text={activeProject.timeframe} speedMs={10} /></p>

              <p><strong><TypewriterText step={6} text="Tech Stack:" speedMs={10} /></strong></p>
              <p><TypewriterText step={7} text={activeProject.techStack} speedMs={9} /></p>
            </div>

            {activeProject.logo && (
              <img
                src={`${process.env.PUBLIC_URL}${activeProject.logo}`}
                alt={activeProject.logoAlt}
                style={{
                  width: '22%',
                  maxWidth: '88px',
                  padding: '0.3em',
                  border: '2px solid var(--crt-accent)',
                  boxShadow: '0 0 8px var(--crt-accent-glow)',
                  flexShrink: 0,
                }}
              />
            )}
          </div>

          <p style={{ marginTop: '0.45em' }}>
            <strong><TypewriterText step={8} text="Highlights:" speedMs={10} /></strong>
          </p>
          <ul style={{ marginTop: '0.25em', paddingLeft: '1.2em', display: 'flex', flexDirection: 'column', gap: '0.35em', lineHeight: 1.45 }}>
            {activeProject.highlights.map((bullet, idx) => (
              <li key={idx}>
                <TypewriterText step={9 + idx} text={bullet} speedMs={6} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </ScreenLayout>
  );
}
