import { describe, expect, it } from 'vitest';
import { rate, slowestPart } from './metrics';

describe('Ex 1 · Read the metric', () => {
  it.each([
    ['LCP', 2500, 'good'],
    ['LCP', 2501, 'needs-improvement'],
    ['LCP', 4000, 'needs-improvement'],
    ['LCP', 4001, 'poor'],
    ['INP', 200, 'good'],
    ['INP', 350, 'needs-improvement'],
    ['INP', 501, 'poor'],
    ['CLS', 0.1, 'good'],
    ['CLS', 0.25, 'needs-improvement'],
    ['CLS', 0.26, 'poor'],
  ] as const)('%s %s is %s', (name, value, rating) => {
    expect(rate(name, value)).toBe(rating);
  });

  it('names the slowest part of an interaction', () => {
    expect(slowestPart({ inputDelay: 300, processingDuration: 20, presentationDelay: 30 })).toBe('inputDelay');
    expect(slowestPart({ inputDelay: 5, processingDuration: 410, presentationDelay: 30 })).toBe('processingDuration');
    expect(slowestPart({ inputDelay: 5, processingDuration: 20, presentationDelay: 180 })).toBe('presentationDelay');
  });
});
