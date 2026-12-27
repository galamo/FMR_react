import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AUTOSAVE_MS, ReplyEditor } from './ReplyEditor';

const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
const type = (value: string) => fireEvent.change(screen.getByLabelText('Message'), { target: { value } });

beforeEach(() => {
  vi.useFakeTimers();
});

describe('Ex 1 · Autosave', () => {
  it('saves every 5 seconds, even while the agent keeps typing, with the latest text', async () => {
    const onSave = vi.fn();
    render(<ReplyEditor orderId="ORD-2043" onSave={onSave} />);
    for (const text of ['H', 'He', 'Hel', 'Hell', 'Hello']) {
      type(text);
      await wait(AUTOSAVE_MS / 5);
    }
    expect(onSave).toHaveBeenCalledExactlyOnceWith({ orderId: 'ORD-2043', text: 'Hello', internal: false });
  });

  it('reads the latest checkbox, and a new onSave function does not restart the timer', async () => {
    const first = vi.fn();
    const latest = vi.fn();
    const { rerender } = render(<ReplyEditor orderId="ORD-2043" onSave={first} />);
    await wait(3000);
    fireEvent.click(screen.getByLabelText('Internal note'));
    rerender(<ReplyEditor orderId="ORD-2043" onSave={latest} />);
    await wait(2000);
    expect(first).not.toHaveBeenCalled();
    expect(latest).toHaveBeenCalledExactlyOnceWith({ orderId: 'ORD-2043', text: '', internal: true });
  });

  it('restarts the timer when the order changes', async () => {
    const onSave = vi.fn();
    const { rerender } = render(<ReplyEditor orderId="ORD-2043" onSave={onSave} />);
    await wait(4000);
    rerender(<ReplyEditor orderId="ORD-2044" onSave={onSave} />);
    await wait(4000);
    expect(onSave).not.toHaveBeenCalled();
    await wait(1000);
    expect(onSave).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ orderId: 'ORD-2044' }));
  });
});
