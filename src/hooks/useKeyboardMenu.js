import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { playHoverClick, playNavClick } from '../utils/soundEngine';
import { NEXT_PAGE } from '../Components/NextButton';

/**
 * Enables full PC keyboard navigation across CRT menus and subpages:
 * - ArrowUp / ArrowDown: cycles menu options (or scrolls .crt-page-body when itemCount === 0)
 * - Enter: activates the highlighted menu option, or advances NEXT when no menu option is selected
 * - Escape / ArrowLeft / Backspace: navigates back via `onBack`
 * - ArrowRight: advances to the next section via `onNext` (or NEXT_PAGE[pathname])
 */
export function useKeyboardMenu({
  itemCount,
  onSelect,
  onBack,
  onNext,
  active = true,
  initialIndex = -1,
}) {
  const [selectedIndex, setSelectedIndex] = useState(initialIndex);
  const navigate = useNavigate();
  const location = useLocation();

  const nextPath = NEXT_PAGE[location.pathname];

  // Fallback next-page handler using NEXT_PAGE so pages calling useKeyboardMenu
  // above <ScreenLayout> still get Enter / ArrowRight progression automatically
  const defaultNext = useCallback(() => {
    if (!nextPath) return;
    navigate(nextPath, { state: { from: location.pathname } });
  }, [nextPath, navigate, location.pathname]);

  const resolvedNext = onNext || (nextPath ? defaultNext : null);

  // Reset highlight index when the number of selectable items changes (e.g. view switch)
  useEffect(() => {
    setSelectedIndex(initialIndex);
  }, [itemCount, initialIndex]);

  useEffect(() => {
    if (!active) return undefined;

    function handleKeyDown(e) {
      // Do not hijack keys when the user is typing inside an input or textarea
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        return;
      }

      // Escape, ArrowLeft, or Backspace steps back to the parent menu or previous route
      if ((e.key === 'Escape' || e.key === 'ArrowLeft' || e.key === 'Backspace') && onBack) {
        e.preventDefault();
        playNavClick();
        onBack();
        return;
      }

      // ArrowRight advances sequentially to the next portfolio page
      if (e.key === 'ArrowRight' && resolvedNext) {
        e.preventDefault();
        playNavClick();
        resolvedNext();
        return;
      }

      // On Enter: activate highlighted menu item if one is selected; otherwise advance NEXT
      // (skip when a specific button or link already has native browser focus)
      if (e.key === 'Enter') {
        if (tag === 'BUTTON' || tag === 'A') {
          return;
        }
        if (itemCount > 0 && selectedIndex >= 0 && selectedIndex < itemCount) {
          e.preventDefault();
          playNavClick();
          onSelect?.(selectedIndex);
        } else if (resolvedNext) {
          e.preventDefault();
          playNavClick();
          resolvedNext();
        }
        return;
      }

      // On text/detail views without menu items, let ArrowUp/ArrowDown scroll the CRT body
      if (itemCount <= 0) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          const scrollBox = document.querySelector('.crt-page-body');
          if (scrollBox) {
            e.preventDefault();
            scrollBox.scrollBy({
              top: e.key === 'ArrowDown' ? 56 : -56,
              behavior: 'smooth',
            });
          }
        }
        return;
      }

      // Cycle downward through menu options (wrapping back to index 0)
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        playHoverClick();
        setSelectedIndex((prev) => (prev < 0 ? 0 : (prev + 1) % itemCount));
      // Cycle upward through menu options (wrapping to the last item)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        playHoverClick();
        setSelectedIndex((prev) => (prev <= 0 ? itemCount - 1 : prev - 1));
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [active, itemCount, onSelect, onBack, resolvedNext, selectedIndex]);

  return { selectedIndex, setSelectedIndex };
}
