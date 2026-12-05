import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ScreenLayout from '../Components/ScreenLayout';
import TypewriterText from '../Components/TypewriterText';
import { useKeyboardMenu } from '../hooks/useKeyboardMenu';

/**
 * About / Home page: sequentially types the greeting, role subtitle, and bio.
 */
export default function Home() {
  const navigate = useNavigate();
  const location = useLocation();

  // Escape navigates back to the referring route (or main menu)
  useKeyboardMenu({
    itemCount: 0,
    onBack: () => navigate(location.state?.from || '/'),
    active: true,
  });

  return (
    <ScreenLayout groupKey="home">
      <TypewriterText
        as="h1"
        step={0}
        text="Hi, I'm Iyaad Cassim"
        speedMs={18}
        style={{ fontSize: '1.45em', marginBottom: '0.45em' }}
      />
      <TypewriterText
        as="h2"
        step={1}
        text="A Software Engineer"
        speedMs={16}
        style={{ fontSize: '1.15em', marginBottom: '0.5em' }}
      />
      <TypewriterText
        as="p"
        step={2}
        text="I like to challenge myself to use new technologies, build sleek software solutions and enjoy showcasing my personality through my code."
        speedMs={11}
        style={{ fontSize: '0.95em', lineHeight: 1.45 }}
      />
    </ScreenLayout>
  );
}
