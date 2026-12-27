import { useEffect } from 'react';

/**
 * Runs `callback` when the user presses `key`.
 * TODO 1: callers pass a new function on every render, so the listener is removed and added every time.
 */
export function useShortcut(key: string, callback: () => void) {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === key) callback();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [key, callback]);
}
