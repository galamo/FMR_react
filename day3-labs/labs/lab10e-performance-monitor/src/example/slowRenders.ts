import type { SlowRender } from './PerformanceMonitor';

/** Stands for your monitoring service. */
let renders: readonly SlowRender[] = [];
const listeners = new Set<() => void>();

export function reportSlowRender(render: SlowRender) {
  renders = [render, ...renders].slice(0, 8);
  setTimeout(() => listeners.forEach((listener) => listener()), 0);
}

export const getSlowRenders = () => renders;

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
