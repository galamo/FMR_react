import { describe, expect, it } from 'vitest';
import type { RenderEntry } from '@shared/perf/renderLog';
import { summarize } from './summary';

const entry = (id: string, phase: RenderEntry['phase'], actualDuration: number, baseDuration = 100): RenderEntry => ({
  id,
  phase,
  actualDuration,
  baseDuration,
  startTime: 0,
  commitTime: 0,
});

describe('Ex 1 · Summary', () => {
  it('counts updates and nested updates, but not mounts', () => {
    const [row] = summarize([entry('Chart', 'mount', 100), entry('Chart', 'update', 50), entry('Chart', 'nested-update', 50)]);
    expect(row).toMatchObject({ id: 'Chart', updates: 2 });
  });

  it('finds the slowest render, mounts included', () => {
    const [row] = summarize([entry('Chart', 'mount', 120), entry('Chart', 'update', 12)]);
    expect(row?.slowest).toBe(120);
  });

  it('calculates the skipped work from the updates only', () => {
    const [row] = summarize([entry('Chart', 'mount', 100), entry('Chart', 'update', 10), entry('Chart', 'update', 30)]);
    expect(row?.skippedPercent).toBe(80);
  });

  it('is 0% without updates, and never below 0%', () => {
    expect(summarize([entry('A', 'mount', 100)])[0]?.skippedPercent).toBe(0);
    expect(summarize([entry('A', 'update', 110)])[0]?.skippedPercent).toBe(0);
  });

  it('puts the slowest part first', () => {
    const rows = summarize([entry('Header', 'mount', 2), entry('Chart', 'mount', 85), entry('Table', 'mount', 35)]);
    expect(rows.map((row) => row.id)).toEqual(['Chart', 'Table', 'Header']);
  });
});
