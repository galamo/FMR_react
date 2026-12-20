import { useEffect, useRef } from 'react';

/**
 * Counts how many times the calling component has rendered, without causing a render itself.
 *
 * The count lives in a ref and is written straight into a <span> after each commit.
 * We never read `count.current` during render (that would be impure and the
 * react-hooks lint rule flags it): the DOM is updated in an effect instead.
 *
 * Dev note: StrictMode runs mount effects twice, so the badge starts at 2 in `npm run lab22`.
 */
export function useRenderBadge() {
  const count = useRef(0);
  const badge = useRef<HTMLSpanElement>(null);

  // No deps array: runs after every commit of this component.
  useEffect(() => {
    count.current += 1;
    if (badge.current) badge.current.textContent = String(count.current);
  });

  return badge;
}
