import { flushSync } from 'react-dom';

export interface Run {
  /** From setting the letter until it is on the screen, worst letter. */
  letterMs: number;
  /** Everything React rendered for the whole word. */
  renderMs: number;
}

const WORD = 'react';
const nextPaint = () => new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Types the same word in the same way every time.
 * flushSync: React handles a real key press right away, and this does the same.
 */
export async function typeWord(onSearch: (text: string) => void, renderedMs: () => number): Promise<Run> {
  flushSync(() => onSearch(''));
  await wait(600);
  const before = renderedMs();
  let letterMs = 0;
  for (let i = 1; i <= WORD.length; i++) {
    const start = performance.now();
    flushSync(() => onSearch(WORD.slice(0, i)));
    await nextPaint();
    letterMs = Math.max(letterMs, performance.now() - start);
    await wait(600); // let deferred work finish
  }
  return { letterMs, renderMs: renderedMs() - before };
}

/** The middle run. One strange run does not change it. */
export function middleRun(runs: readonly Run[]): Run {
  const middle = (values: number[]) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)] ?? 0;
  return { letterMs: middle(runs.map((run) => run.letterMs)), renderMs: middle(runs.map((run) => run.renderMs)) };
}

export interface SavedResult extends Run {
  step: string;
  build: string;
  domNodes: number;
}

const KEY = 'lab10h-results';

export function loadResults(): SavedResult[] {
  return JSON.parse(localStorage.getItem(KEY) ?? '[]') as SavedResult[];
}

/** One line for each step and build. A new measurement replaces the old one. */
export function saveResult(result: SavedResult) {
  const others = loadResults().filter((old) => old.step !== result.step || old.build !== result.build);
  localStorage.setItem(KEY, JSON.stringify([...others, result]));
}

export function clearResults() {
  localStorage.removeItem(KEY);
}
