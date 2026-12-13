import { useLayoutEffect, useRef } from 'react';

/** Shows how long ago `since` (a performance.now() timestamp) was, measured when this mounts. */
export function Elapsed({ since }: { since: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (ref.current) ref.current.textContent = `${((performance.now() - since) / 1000).toFixed(2)} s`;
  }, [since]);
  return <strong ref={ref}>…</strong>;
}
