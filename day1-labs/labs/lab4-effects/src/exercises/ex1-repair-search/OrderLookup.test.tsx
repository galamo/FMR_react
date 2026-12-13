import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { configureApi } from '@shared/api';
import { OrderLookup } from './OrderLookup';

const input = () => screen.getByLabelText(/customer or order id/i);
const resultItems = () => within(screen.getByRole('list', { name: 'Results' })).queryAllByRole('listitem');

describe('Ex 1 · A. overlapping requests', () => {
  it('shows results for the latest query even when an earlier request is slower', async () => {
    vi.useFakeTimers();
    // "a" takes 1000 ms, "ada" takes 100 ms: the old response arrives LAST.
    configureApi({ latency: ({ params }) => (params.query === 'a' ? 1000 : 100) });
    render(<OrderLookup />);

    fireEvent.change(input(), { target: { value: 'a' } });
    fireEvent.change(input(), { target: { value: 'ada' } });
    await act(() => vi.advanceTimersByTimeAsync(1500));

    const items = resultItems();
    expect(items).toHaveLength(1);
    expect(items[0]).toHaveTextContent('Ada Lovelace');
    expect(screen.queryByText('Searching…')).not.toBeInTheDocument();
  });

  it('clears the results when the query is emptied', async () => {
    vi.useFakeTimers();
    configureApi({ latency: 100 });
    render(<OrderLookup />);

    fireEvent.change(input(), { target: { value: 'grace' } });
    await act(() => vi.advanceTimersByTimeAsync(200));
    expect(resultItems()).toHaveLength(1);

    fireEvent.change(input(), { target: { value: '' } });
    expect(resultItems()).toHaveLength(0);
  });
});

describe('Ex 1 · B. listeners', () => {
  it('removes every window listener it added when it unmounts', () => {
    const add = vi.spyOn(window, 'addEventListener');
    const remove = vi.spyOn(window, 'removeEventListener');

    const { unmount } = render(<OrderLookup />);
    const added = add.mock.calls.filter(([type]) => type === 'resize' || type === 'keydown');
    expect(added.map(([type]) => type).sort()).toEqual(['keydown', 'resize']);

    unmount();
    for (const [type, listener] of added) {
      const removed = remove.mock.calls.some(([t, l]) => t === type && l === listener);
      expect(removed, `the "${type}" listener was removed`).toBe(true);
    }
  });

  it('still focuses the input on "/" and tracks the window width', () => {
    render(<OrderLookup />);
    fireEvent.keyDown(window, { key: '/' });
    expect(input()).toHaveFocus();

    act(() => {
      window.innerWidth = 777;
      window.dispatchEvent(new Event('resize'));
    });
    expect(screen.getByText(/window 777px/)).toBeInTheDocument();
  });
});

describe('Ex 1 · C. stale closure', () => {
  it('counts the seconds the widget has been open', () => {
    vi.useFakeTimers();
    render(<OrderLookup />);
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByText(/Open for 3s/)).toBeInTheDocument();
  });
});
