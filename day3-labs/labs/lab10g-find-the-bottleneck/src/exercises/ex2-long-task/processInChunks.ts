import { yieldToMain } from '@shared/perf/yieldToMain';

export interface ChunkOptions {
  /** Stop and let the browser work after this many ms. Must be well under 50. */
  budgetMs?: number;
  /** For the tests. */
  pause?: () => Promise<void>;
}

// TODO: this is one long task. Work until the budget is used up, then `await pause()` and go on.
//  - Read the clock with performance.now().
//  - Do not pause after every item: pausing has a cost too.
//  - Do not pause after the last item.
export async function processInChunks<T>(
  items: readonly T[],
  work: (item: T) => void,
  { budgetMs: _budgetMs = 16, pause: _pause = yieldToMain }: ChunkOptions = {},
): Promise<void> {
  for (const item of items) work(item);
}
