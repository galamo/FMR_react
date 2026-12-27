import { beforeEach, describe, expect, it, vi } from 'vitest';
import { measureTrack } from './measureTrack';

const measure = vi.fn();
beforeEach(() => {
  measure.mockReset();
  vi.spyOn(performance, 'measure').mockImplementation(measure);
});

describe('Ex 2 · Your own track', () => {
  it('returns the result of the work', () => {
    expect(measureTrack('Reports', 'Build report', () => 42)).toBe(42);
  });

  it('adds one entry to the track', () => {
    measureTrack('Reports', 'Build report', () => 42);
    expect(measure).toHaveBeenCalledExactlyOnceWith('Build report', {
      start: expect.any(Number),
      end: expect.any(Number),
      detail: { devtools: { dataType: 'track-entry', trackGroup: 'ShopOps', track: 'Reports', color: 'tertiary' } },
    });
  });

  it('starts before the work and ends after it', () => {
    let during = 0;
    measureTrack('Reports', 'Build report', () => {
      during = performance.now();
    });
    const [, options] = measure.mock.calls[0] as [string, { start: number; end: number }];
    expect(options.start).toBeLessThanOrEqual(during);
    expect(options.end).toBeGreaterThanOrEqual(during);
  });

  it('records the entry also when the work throws', () => {
    expect(() =>
      measureTrack('Reports', 'Build report', () => {
        throw new Error('no data');
      }),
    ).toThrow('no data');
    expect(measure).toHaveBeenCalledTimes(1);
  });
});
