import { describe, expect, it } from 'vitest';
import type { Visit } from '../../example/visits';
import { p75, reportByDevice } from './report';

const visit = (device: Visit['device'], LCP: number, INP = 100, CLS = 0.01): Visit => ({ device, LCP, INP, CLS });

describe('Ex 1 · p75 report', () => {
  it('p75 covers 75% of the values', () => {
    expect(p75([1, 2, 3, 4])).toBe(3);
    expect(p75([10])).toBe(10);
    expect(p75([400, 100, 300, 200, 1000, 500, 600, 700])).toBe(600);
  });

  it('p75 does not change its input', () => {
    const values = [3, 1, 2];
    p75(values);
    expect(values).toEqual([3, 1, 2]);
  });

  it('makes one report for each device, phone first', () => {
    const report = reportByDevice([visit('laptop', 900), visit('phone', 3000), visit('phone', 2000)]);
    expect(report.map((row) => [row.device, row.visits])).toEqual([
      ['phone', 2],
      ['laptop', 1],
    ]);
  });

  it('passes only when all three metrics are good', () => {
    expect(reportByDevice([visit('phone', 2500, 200, 0.1)])[0]?.passes).toBe(true);
    expect(reportByDevice([visit('phone', 2501)])[0]?.passes).toBe(false);
    expect(reportByDevice([visit('phone', 1000, 201)])[0]?.passes).toBe(false);
    expect(reportByDevice([visit('phone', 1000, 100, 0.2)])[0]?.passes).toBe(false);
  });

  it('leaves out a device without visits', () => {
    expect(reportByDevice([visit('laptop', 900)])).toHaveLength(1);
  });
});
