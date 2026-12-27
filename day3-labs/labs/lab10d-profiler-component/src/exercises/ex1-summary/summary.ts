import type { RenderEntry } from '@shared/perf/renderLog';

export interface RenderSummary {
  id: string;
  /** How many times this part rendered again. Mounts do not count. */
  updates: number;
  /** The longest actualDuration, mounts included. */
  slowest: number;
  /** 0 to 100, rounded: 1 - (sum of actual / sum of base), updates only. 0 when there are no updates. */
  skippedPercent: number;
}

// TODO: make one summary for each id, the part with the longest render first.
// "nested-update" is also an update.
export function summarize(_entries: readonly RenderEntry[]): RenderSummary[] {
  return [];
}
