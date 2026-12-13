import { useEffect, useLayoutEffect, useRef } from 'react';
import { logEvent } from './renderLogStore';

/**
 * Logs each step of the update pipeline for one component:
 *
 *   render         → React called your function (may be thrown away, may run twice in Strict Mode)
 *   layout effect  → DOM is updated, browser has NOT painted yet
 *   effect         → after paint
 *   mount/unmount  → the component instance was created / destroyed
 *
 * ⚠️ Teaching tool only: it writes to a ref and logs *during render*, which a
 * real component must never do (render must be pure). That is exactly why the
 * Strict Mode double render shows up in the timeline.
 */
export function useRenderLog(name: string, detail?: string): number {
  const renders = useRef(0);
  // eslint-disable-next-line react-hooks/refs -- deliberate: counting renders for the demo
  renders.current += 1;
  // eslint-disable-next-line react-hooks/refs -- deliberate: logging during render for the demo
  logEvent(name, 'render', detail ? `#${renders.current} ${detail}` : `#${renders.current}`);

  useLayoutEffect(() => {
    logEvent(name, 'layout effect');
  });

  useEffect(() => {
    logEvent(name, 'effect');
  });

  useEffect(() => {
    logEvent(name, 'mount');
    return () => logEvent(name, 'unmount');
  }, [name]);

  // eslint-disable-next-line react-hooks/refs -- deliberate: exposing the counter for display
  return renders.current;
}
