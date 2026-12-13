import { act, fireEvent, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useEventListener } from './hooks/useEventListener';
import { useInterval } from './hooks/useInterval';
import { useLatestRequest } from './hooks/useLatestRequest';

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('useInterval', () => {
  it('calls the latest callback every delay, without restarting the timer', () => {
    vi.useFakeTimers();
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = renderHook(({ cb }) => useInterval(cb, 1000), { initialProps: { cb: first } });

    act(() => vi.advanceTimersByTime(1000));
    expect(first).toHaveBeenCalledTimes(1);

    act(() => vi.advanceTimersByTime(600));
    rerender({ cb: second }); // new callback mid-interval
    act(() => vi.advanceTimersByTime(400)); // 1000 ms since the last tick

    expect(second).toHaveBeenCalledTimes(1);
    expect(first).toHaveBeenCalledTimes(1);
  });

  it('pauses with null and clears on unmount', () => {
    vi.useFakeTimers();
    const cb = vi.fn();
    const { rerender, unmount } = renderHook(({ delay }) => useInterval(cb, delay), {
      initialProps: { delay: 500 as number | null },
    });
    act(() => vi.advanceTimersByTime(1000));
    expect(cb).toHaveBeenCalledTimes(2);

    rerender({ delay: null });
    act(() => vi.advanceTimersByTime(2000));
    expect(cb).toHaveBeenCalledTimes(2);

    rerender({ delay: 500 });
    unmount();
    act(() => vi.advanceTimersByTime(2000));
    expect(cb).toHaveBeenCalledTimes(2);
  });
});

describe('useEventListener', () => {
  it('calls the latest handler and subscribes only once', () => {
    const add = vi.spyOn(window, 'addEventListener');
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = renderHook(({ handler }) => useEventListener('keydown', handler), {
      initialProps: { handler: first },
    });

    rerender({ handler: second });
    rerender({ handler: second });
    fireEvent.keyDown(window, { key: 'k' });

    expect(second).toHaveBeenCalledTimes(1);
    expect(second.mock.calls[0]?.[0]).toBeInstanceOf(KeyboardEvent);
    expect(first).not.toHaveBeenCalled();
    expect(add.mock.calls.filter(([type]) => type === 'keydown')).toHaveLength(1);
  });

  it('removes the listener on unmount', () => {
    const handler = vi.fn();
    const { unmount } = renderHook(() => useEventListener('resize', handler));
    unmount();
    window.dispatchEvent(new Event('resize'));
    expect(handler).not.toHaveBeenCalled();
  });
});

describe('useLatestRequest', () => {
  it('goes loading → success', async () => {
    const d = deferred<string[]>();
    const { result } = renderHook(() => useLatestRequest('q', () => d.promise));
    expect(result.current).toEqual({ status: 'loading' });
    await act(async () => d.resolve(['a', 'b']));
    expect(result.current).toEqual({ status: 'success', data: ['a', 'b'] });
  });

  it('aborts the previous request and ignores its late result', async () => {
    const calls: { key: string; signal: AbortSignal; d: ReturnType<typeof deferred<string>> }[] = [];
    const request = (key: string, signal: AbortSignal) => {
      const d = deferred<string>();
      calls.push({ key, signal, d });
      return d.promise;
    };
    const { result, rerender } = renderHook(({ key }) => useLatestRequest(key, request), { initialProps: { key: 'a' } });

    rerender({ key: 'ab' });
    expect(calls.map((c) => c.key)).toEqual(['a', 'ab']);
    expect(calls[0]!.signal.aborted).toBe(true);
    expect(result.current).toEqual({ status: 'loading' });

    await act(async () => calls[1]!.d.resolve('result for ab'));
    await act(async () => calls[0]!.d.resolve('late result for a'));
    expect(result.current).toEqual({ status: 'success', data: 'result for ab' });
  });

  it('turns failures into an error state, but not aborts', async () => {
    const d = deferred<string>();
    const { result } = renderHook(() => useLatestRequest(1, () => d.promise));
    await act(async () => d.reject(new DOMException('aborted', 'AbortError')));
    expect(result.current).toEqual({ status: 'loading' });

    const d2 = deferred<string>();
    const { result: result2 } = renderHook(() => useLatestRequest(2, () => d2.promise));
    await act(async () => d2.reject(new Error('boom')));
    expect(result2.current).toMatchObject({ status: 'error', error: new Error('boom') });
  });

  it('does not refetch when only the inline request function changes', () => {
    const request = vi.fn((_key: string, _signal: AbortSignal) => new Promise<string>(() => {}));
    const { rerender } = renderHook(() => useLatestRequest('same', (k, s) => request(k, s)));
    rerender();
    rerender();
    expect(request).toHaveBeenCalledTimes(1);
  });
});
