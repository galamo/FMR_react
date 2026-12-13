import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';

/**
 * Subscribe to a DOM event for the lifetime of the component.
 *
 * The handler is kept in a ref (updated after every render), so:
 *  - the listener always calls the LATEST handler (no stale closures), and
 *  - we subscribe once per target/type, not once per render.
 * (Day 3: React's useEffectEvent is the built-in version of this pattern.)
 */
export function useEventListener<K extends keyof WindowEventMap>(
  target: Window,
  type: K,
  handler: (event: WindowEventMap[K]) => void,
): void;
export function useEventListener<K extends keyof DocumentEventMap>(
  target: Document,
  type: K,
  handler: (event: DocumentEventMap[K]) => void,
): void;
export function useEventListener<K extends keyof HTMLElementEventMap>(
  target: RefObject<HTMLElement | null>,
  type: K,
  handler: (event: HTMLElementEventMap[K]) => void,
): void;
export function useEventListener(
  target: Window | Document | RefObject<HTMLElement | null>,
  type: string,
  handler: (event: Event) => void,
): void {
  const handlerRef = useRef(handler);

  useLayoutEffect(() => {
    handlerRef.current = handler;
  });

  useEffect(() => {
    const element = 'current' in target ? target.current : target;
    if (!element) return;
    const listener = (event: Event) => handlerRef.current(event);
    element.addEventListener(type, listener);
    return () => element.removeEventListener(type, listener);
  }, [target, type]);
}
