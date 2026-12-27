import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { busyWait } from '@shared/ui/perf';
import { RenderBudget } from './RenderBudget';

function Chart({ cost }: { cost: number }) {
  busyWait(cost);
  return <p>Chart</p>;
}

function setup(costs: readonly number[], allowed?: number) {
  const onOverBudget = vi.fn();
  const ui = (cost: number) => (
    <RenderBudget id="Chart" threshold={20} allowed={allowed} onOverBudget={onOverBudget}>
      <Chart cost={cost} />
    </RenderBudget>
  );
  const [first = 0, ...rest] = costs;
  const { rerender } = render(ui(first));
  for (const cost of rest) rerender(ui(cost));
  return onOverBudget;
}

describe('Ex 1 · Render budget', () => {
  it('shows its children', () => {
    setup([0]);
    expect(screen.getByText('Chart')).toBeInTheDocument();
  });

  it('reports on the third slow update, and does not count the mount', () => {
    expect(setup([40, 40, 40])).not.toHaveBeenCalled();
    expect(setup([40, 40, 40, 40])).toHaveBeenCalledExactlyOnceWith({ id: 'Chart', slowUpdates: 3, duration: expect.any(Number) });
  });

  it('does not count fast updates', () => {
    expect(setup([0, 40, 0, 40, 0])).not.toHaveBeenCalled();
  });

  it('reports only once', () => {
    expect(setup([0, 40, 40, 40, 40, 40])).toHaveBeenCalledTimes(1);
  });

  it('uses `allowed`', () => {
    expect(setup([0, 40], 1)).toHaveBeenCalledTimes(1);
  });
});
