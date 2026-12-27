import { Profiler } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BIGGEST, OrdersDashboard } from './OrdersDashboard';

function setup() {
  const onRender = vi.fn();
  render(
    <Profiler id="page" onRender={onRender}>
      <OrdersDashboard />
    </Profiler>,
  );
  onRender.mockClear();
  return () => onRender.mock.calls.map((call) => call[2] as number);
}

describe('Ex 2 · Biggest bottleneck', () => {
  it('names the biggest one', () => {
    expect(BIGGEST).toBe('RevenueChart');
  });

  it('typing no longer renders the chart', () => {
    const durations = setup();
    fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'dana' } });
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(durations()).toHaveLength(1);
    expect(durations()[0]).toBeLessThan(110);
  });

  it('changing the currency still renders it', () => {
    const durations = setup();
    fireEvent.change(screen.getByLabelText('Currency'), { target: { value: 'EUR' } });
    expect(screen.getByText('Revenue in EUR')).toBeInTheDocument();
    expect(durations()[0]).toBeGreaterThan(110);
  });
});
