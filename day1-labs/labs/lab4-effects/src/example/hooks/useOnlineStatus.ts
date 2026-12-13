import { useState } from 'react';
import { useEventListener } from './useEventListener';

/** true while the browser reports a network connection. Built from useEventListener. */
export function useOnlineStatus(): boolean {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEventListener(window, 'online', () => setOnline(true));
  useEventListener(window, 'offline', () => setOnline(false));
  return online;
}
