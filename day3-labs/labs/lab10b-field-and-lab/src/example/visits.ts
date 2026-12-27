export type Device = 'phone' | 'laptop';

/** One page view, as a real user's browser would report it. */
export interface Visit {
  device: Device;
  LCP: number;
  INP: number;
  CLS: number;
}

/** Same numbers on every run. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

const TYPICAL = {
  phone: { LCP: 2400, INP: 210, CLS: 0.05 },
  laptop: { LCP: 1100, INP: 60, CLS: 0.02 },
} as const;

/** Simulated field data: most visits are fine, some are much slower. */
export function simulateVisits(count: number): Visit[] {
  const random = seeded(7);
  return Array.from({ length: count }, () => {
    const device: Device = random() < 0.65 ? 'phone' : 'laptop';
    const slow = 0.6 + random() ** 3 * 3;
    const typical = TYPICAL[device];
    return { device, LCP: Math.round(typical.LCP * slow), INP: Math.round(typical.INP * slow), CLS: Number((typical.CLS * slow).toFixed(3)) };
  });
}

/** Sort, then take the value that covers p percent of the visits. */
export function percentile(values: readonly number[], p: number): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.max(0, Math.ceil((p / 100) * sorted.length) - 1)] ?? 0;
}
