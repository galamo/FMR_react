import { useEffect, useLayoutEffect, useRef } from 'react';

/** Block the main thread for `ms` milliseconds. Demo-only: simulates an expensive render. */
export function busyWait(ms: number): void {
  const end = performance.now() + ms;
  while (performance.now() < end) {
    // spin
  }
}

/**
 * A clock driven by requestAnimationFrame. It writes straight to the DOM (no React state),
 * so it only freezes when the main thread is blocked, e.g. by a long synchronous render.
 */
export function Heartbeat() {
  const dotRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let worst = 0;
    let worstAt = 0;
    const tick = (now: number) => {
      const gap = now - last;
      last = now;
      if (gap > worst || now - worstAt > 3000) {
        worst = gap;
        worstAt = now;
      }
      const frozen = gap > 100;
      if (dotRef.current) {
        dotRef.current.style.transform = `scale(${1 + 0.35 * Math.sin(now / 120)})`;
        dotRef.current.style.background = frozen ? 'var(--danger)' : 'var(--success)';
      }
      if (textRef.current) textRef.current.textContent = `longest frame (3 s): ${Math.round(worst)} ms`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <span className="heartbeat small" title="Stops pulsing while the main thread is blocked">
      <span ref={dotRef} className="heartbeat-dot" aria-hidden="true" />
      <span ref={textRef} className="muted">longest frame (3 s): 0 ms</span>
    </span>
  );
}

/**
 * Measures "key pressed → that keystroke committed to the screen".
 * Attach `onKeyDown` to the input and render `<span ref={outputRef} />`.
 * `value` is the input's state: the layout effect runs right after React commits it.
 */
export function useKeystrokeLag(value: string) {
  const startedAt = useRef<number | null>(null);
  const outputRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (startedAt.current == null || !outputRef.current) return;
    const lag = Math.round(performance.now() - startedAt.current);
    startedAt.current = null;
    outputRef.current.textContent = `${lag} ms`;
    outputRef.current.style.color = lag > 100 ? 'var(--danger)' : 'var(--success)';
  }, [value]);

  return {
    onKeyDown: () => {
      startedAt.current = performance.now();
    },
    outputRef,
  };
}
