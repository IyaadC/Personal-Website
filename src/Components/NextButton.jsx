import { useNavigate, useLocation } from 'react-router-dom';
import { playHoverClick, playNavClick } from '../utils/soundEngine';

// Sequential page order used by the top-right NEXT button and ArrowRight shortcut
export const NEXT_PAGE = {
  '/home': '/education',
  '/education': '/experience',
  '/experience': '/projects',
  '/projects': '/contact',
  '/contact': '/',
};

// Display labels corresponding to each next route
export const NEXT_LABEL = {
  '/home': 'EDUCATION',
  '/education': 'EXPERIENCE',
  '/experience': 'PROJECTS',
  '/projects': 'CONTACT',
  '/contact': 'MAIN MENU',
};

/**
 * Navigates sequentially to the next portfolio section while passing `from`
 * in router state so BackButton knows where the user came from.
 */
export default function NextButton() {
  const navigate = useNavigate();
  const location = useLocation();
  const current = location.pathname;
  const next = NEXT_PAGE[current];

  if (!next) return null;

  const label = NEXT_LABEL[current];

  return (
    <button
      type="button"
      className="menu-Button"
      onMouseEnter={() => playHoverClick()}
      onClick={() => {
        playNavClick();
        navigate(next, { state: { from: current } });
      }}
      style={{ whiteSpace: 'nowrap', marginLeft: 'auto' }}
    >
      &gt;&gt; NEXT: {label}
    </button>
  );
}
