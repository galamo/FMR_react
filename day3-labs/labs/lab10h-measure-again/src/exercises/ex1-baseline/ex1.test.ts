import { describe, expect, it } from 'vitest';
import worksheet from './BASELINE.md?raw';
import { median } from './median';

/** The second column of every table row, without the header lines. */
const answers = worksheet
  .split('\n')
  .filter((line) => line.startsWith('|') && !line.startsWith('|---'))
  .map((line) => line.split('|').map((cell) => cell.trim()))
  .filter(([, name]) => name && !['Condition', 'Recording', 'Question'].includes(name))
  .map(([, name = '', answer = '']) => ({ name, answer }));

describe('Ex 1 · Baseline', () => {
  it('median: the middle value', () => {
    const values = [131, 128, 402, 125, 130];
    expect(median(values)).toBe(130);
    expect(values).toEqual([131, 128, 402, 125, 130]);
    expect(median([10, 40, 20, 30])).toBe(25);
    expect(median([])).toBe(0);
  });

  it('every cell of BASELINE.md is filled in', () => {
    expect(answers).toHaveLength(13);
    expect(answers.filter(({ answer }) => answer === '').map(({ name }) => name)).toEqual([]);
  });

  it('the median in BASELINE.md is right', () => {
    const recordings = answers.filter(({ name }) => /^[1-5]$/.test(name)).map(({ answer }) => Number.parseFloat(answer || 'NaN'));
    const written = Number.parseFloat(answers.find(({ name }) => name.startsWith('Median'))?.answer || 'NaN');
    expect(written).toBeCloseTo(median(recordings), 0);
  });
});
