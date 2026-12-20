import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ProductAggregations } from './ProductAggregations';
import { ALL_PRICES, PRICE_RANGES, countProductsByCategory } from './productData';

afterEach(() => vi.restoreAllMocks());

it.each([
  { memoized: false, mode: 'without', categoryRuns: ['price totals', 'product counts'], rangeRuns: ['price totals', 'product counts'] },
  { memoized: true, mode: 'with', categoryRuns: ['price totals'], rangeRuns: ['product counts'] },
])('recalculates the expected charts $mode useMemo', ({ memoized, mode, categoryRuns, rangeRuns }) => {
  const trace = vi.spyOn(console, 'count').mockImplementation(() => {});
  render(<ProductAggregations memoized={memoized} />);

  const labelsFor = (calculations: string[]) => calculations.map((name) => [`Lab 19 · ${mode} useMemo · ${name}`]);
  expect(trace.mock.calls).toEqual(labelsFor(['price totals', 'product counts']));
  expect(screen.getByText('Total: $257')).toBeInTheDocument();
  expect(screen.getByText('Total: 16')).toBeInTheDocument();
  trace.mockClear();

  fireEvent.change(screen.getByLabelText('Product categories'), { target: { value: 'books-games' } });
  expect(trace.mock.calls).toEqual(labelsFor(categoryRuns));
  expect(screen.getByText('Total: $126')).toBeInTheDocument();
  expect(screen.getByText('Total: 16')).toBeInTheDocument();
  trace.mockClear();

  fireEvent.change(screen.getByLabelText('Price range'), { target: { value: '10-20' } });
  expect(trace.mock.calls).toEqual(labelsFor(rangeRuns));
  expect(screen.getByText('Total: $126')).toBeInTheDocument();
  expect(screen.getByText('Total: 6')).toBeInTheDocument();
});

it('counts each product in exactly one price band, including products on the boundaries', () => {
  const buckets = PRICE_RANGES.filter(({ id }) => id !== ALL_PRICES.id);
  const values = buckets.map((range) => countProductsByCategory(range).map(({ value }) => value));

  expect(values).toEqual([
    [1, 1, 1, 1],
    [2, 1, 2, 1],
    [1, 2, 1, 2],
  ]);
});
