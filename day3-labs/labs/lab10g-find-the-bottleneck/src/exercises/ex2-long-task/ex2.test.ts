import { beforeEach, describe, expect, it, vi } from 'vitest';
import { processInChunks } from './processInChunks';

/** A clock that moves only when we work. */
let now = 0;
beforeEach(() => {
  now = 0;
  vi.spyOn(performance, 'now').mockImplementation(() => now);
});

const items = Array.from({ length: 10 }, (_, i) => i);

describe('Ex 2 · Long task', () => {
  it('handles every item, in order', async () => {
    const seen: number[] = [];
    await processInChunks(items, (item) => seen.push(item), { pause: async () => {} });
    expect(seen).toEqual(items);
  });

  it('never works much longer than the budget without a pause', async () => {
    let longest = 0;
    let start = 0;
    await processInChunks(
      items,
      () => {
        now += 5;
        longest = Math.max(longest, now - start);
      },
      {
        budgetMs: 10,
        pause: async () => {
          start = now;
        },
      },
    );
    expect(longest).toBeLessThanOrEqual(15);
  });

  it('does not pause after every item, and not after the last one', async () => {
    const pause = vi.fn(async () => {});
    await processInChunks(items, () => (now += 5), { budgetMs: 10, pause });
    expect(pause).toHaveBeenCalledTimes(4);
  });

  it('does not pause when everything fits in the budget', async () => {
    const pause = vi.fn(async () => {});
    await processInChunks(items, () => (now += 1), { budgetMs: 50, pause });
    expect(pause).not.toHaveBeenCalled();
  });
});
