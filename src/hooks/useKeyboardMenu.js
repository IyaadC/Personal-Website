import { useEffect, useState } from 'react';

/**
 * Enables ArrowUp / ArrowDown + Enter selection across menu items, plus Escape
 * to go back, while ignoring keystrokes when focus is inside an input/textarea.
 */
export function useKeyboardMenu({
  itemCount,
  onSelect,
  onBack,
  active = true,
  initialIndex = -1,
}) {
  const [selectedIndex, setSelectedIndex] = useState(initialIndex);

  // Reset highlight index when the number of selectable items changes (e.g. view switch)
  useEffect(() => {
    setSelectedIndex(initialIndex);
  }, [itemCount, initialIndex]);

  useEffect(() => {
    if (!active) return undefined;

    function handleKeyDown(e) {
      // Do not hijack arrow/Enter/Escape keys when the user is typing into a form field
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        return;
      }

      // Escape returns to the parent menu or previous route
      if (e.key === 'Escape' && onBack) {
        e.preventDefault();
        onBack();
        return;
      }

      if (itemCount <= 0) return;

      // Cycle downward through menu options (wrapping back to index 0)
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev < 0 ? 0 : (prev + 1) % itemCount));
      // Cycle upward through menu options (wrapping to the last item)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev <= 0 ? itemCount - 1 : prev - 1));
      // Activate the currently highlighted option
      } else if (e.key === 'Enter' && selectedIndex >= 0 && selectedIndex < itemCount) {
        e.preventDefault();
        onSelect?.(selectedIndex);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [active, itemCount, onSelect, onBack, selectedIndex]);

  return { selectedIndex, setSelectedIndex };
}
