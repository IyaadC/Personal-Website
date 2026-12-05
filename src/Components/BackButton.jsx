import { useNavigate, useLocation } from 'react-router-dom';
import { playHoverClick, playNavClick } from '../utils/soundEngine';

/**
 * Navigates back to the previous page tracked in router state (defaults to '/'),
 * or runs a custom onBack handler when provided.
 */
export default function BackButton({ onBack }) {
  const navigate = useNavigate();
  const location = useLocation();
  // Safety fallback if a visitor opens a subpage URL directly
  const prevLocation = location.state?.from || '/';

  return (
    <button
      type="button"
      className="menu-Button"
      onMouseEnter={() => playHoverClick()}
      onClick={() => {
        playNavClick();
        if (onBack) {
          onBack();
        } else {
          navigate(prevLocation);
        }
      }}
      style={{ whiteSpace: 'nowrap' }}
    >
      &lt;&lt; BACK
    </button>
  );
}
