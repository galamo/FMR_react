import { useRef } from 'react';

/**
 * Counts how many times the calling component rendered. Teaching tool only: writing a ref
 * during render is not allowed in real components (render must be pure).
 */
export function useRenderCount(): number {
  const count = useRef(0);
  // eslint-disable-next-line react-hooks/refs -- deliberate: counting renders for the demo
  count.current += 1;
  // eslint-disable-next-line react-hooks/refs -- deliberate: exposing the counter for display
  return count.current;
}
