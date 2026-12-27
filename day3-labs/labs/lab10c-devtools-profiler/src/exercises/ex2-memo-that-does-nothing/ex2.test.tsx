import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { OrdersPage } from './OrdersPage';

/** With memo working, the Profiler reports nothing, or an update of almost 0 ms. */
function slowRenders(onRender: ReturnType<typeof vi.fn>) {
  return onRender.mock.calls.filter((call) => (call[2] as number) > 20).length;
}

describe('Ex 2 · memo that does nothing', () => {
  it('typing a note does not render the table', () => {
    const onRender = vi.fn();
    render(<OrdersPage onRender={onRender} />);
    onRender.mockClear();
    for (const value of ['a', 'ab', 'abc']) fireEvent.change(screen.getByLabelText('Note'), { target: { value } });
    expect(screen.getByLabelText('Note')).toHaveValue('abc');
    expect(slowRenders(onRender)).toBe(0);
  });

  it('changing the status still renders it', () => {
    const onRender = vi.fn();
    render(<OrdersPage onRender={onRender} />);
    onRender.mockClear();
    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'pending' } });
    expect(slowRenders(onRender)).toBe(1);
    expect(screen.getByRole('button', { name: 'Open ORD-2' })).toBeInTheDocument();
  });

  it('the select button still works, without a new render of the table', () => {
    const onRender = vi.fn();
    render(<OrdersPage onRender={onRender} />);
    onRender.mockClear();
    fireEvent.click(screen.getByRole('button', { name: 'Open ORD-3' }));
    expect(screen.getByText('Selected: ORD-3')).toBeInTheDocument();
    expect(slowRenders(onRender)).toBe(0);
  });
});
