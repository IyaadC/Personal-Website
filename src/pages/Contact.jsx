import React, { useCallback, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { MdEmail } from 'react-icons/md';
import ScreenLayout from '../Components/ScreenLayout';
import TypewriterText from '../Components/TypewriterText';
import { useKeyboardMenu } from '../hooks/useKeyboardMenu';
import { playHoverClick, playNavClick } from '../utils/soundEngine';

// External contact links displayed as terminal buttons
const CONTACT_LINKS = [
  { label: 'GITHUB', href: 'https://github.com/IyaadC', icon: 'github' },
  { label: 'LINKEDIN', href: 'https://www.linkedin.com/in/iyaad-cassim-792021259/', icon: 'linkedin' },
  { label: 'EMAIL', href: 'mailto:iyaadcassim2001@gmail.com', icon: 'email' },
];

/**
 * Contact page: sequentially types the greeting and contact links with hover/click SFX
 * and ArrowUp/ArrowDown + Enter keyboard support.
 */
export default function Contact() {
  const navigate = useNavigate();
  const location = useLocation();

  const linkIcons = useMemo(
    () => ({
      github: <FaGithub />,
      linkedin: <FaLinkedin />,
      email: <MdEmail />,
    }),
    []
  );

  // Open the selected contact link when activated via Enter
  const handleSelect = useCallback((idx) => {
    const item = CONTACT_LINKS[idx];
    if (!item) return;
    playNavClick();
    window.open(item.href, '_blank', 'noopener,noreferrer');
  }, []);

  const { selectedIndex } = useKeyboardMenu({
    itemCount: CONTACT_LINKS.length,
    onSelect: handleSelect,
    onBack: () => navigate(location.state?.from || '/'),
    active: true,
  });

  return (
    <ScreenLayout groupKey="contact" bodyStyle={{ gap: '0.85em', paddingTop: '0.6em' }}>
      <TypewriterText
        as="h1"
        step={0}
        text=">> Here are my points of contact. I'm always looking for a new project to work on. Let's get in touch."
        speedMs={13}
        style={{ fontSize: '0.98em', lineHeight: 1.4 }}
      />

      {CONTACT_LINKS.map((item, idx) => (
        <a
          key={item.label}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.label}
          className={`menu-Button${selectedIndex === idx ? ' menu-Button--active' : ''}`}
          style={{ textDecoration: 'none' }}
          onMouseEnter={() => playHoverClick()}
          onClick={playNavClick}
        >
          &gt;&gt; {linkIcons[item.icon]} <TypewriterText step={idx + 1} text={item.label} speedMs={14} />
        </a>
      ))}
    </ScreenLayout>
  );
}
