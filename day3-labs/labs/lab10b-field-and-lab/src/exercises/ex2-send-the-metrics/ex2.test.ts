import { afterEach, describe, expect, it, vi } from 'vitest';
import { createVitalsReporter, type VitalsReporter } from './reporter';

const metric = (id: string, value: number) => ({ id, name: 'INP', value, rating: 'good', delta: 1, entries: [] });

function setVisibility(state: DocumentVisibilityState) {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state);
  document.dispatchEvent(new Event('visibilitychange'));
}

let reporter: VitalsReporter | undefined;
afterEach(() => reporter?.stop());

describe('Ex 2 · Send the metrics', () => {
  it('waits until the page is hidden, then sends one message', () => {
    const send = vi.fn();
    reporter = createVitalsReporter(send);
    reporter.add(metric('a', 100));
    reporter.add(metric('b', 200));
    expect(send).not.toHaveBeenCalled();
    setVisibility('hidden');
    expect(send).toHaveBeenCalledExactlyOnceWith([
      { id: 'a', name: 'INP', value: 100, rating: 'good' },
      { id: 'b', name: 'INP', value: 200, rating: 'good' },
    ]);
  });

  it('keeps only the last value of each id', () => {
    const send = vi.fn();
    reporter = createVitalsReporter(send);
    reporter.add(metric('a', 100));
    reporter.add(metric('a', 350));
    setVisibility('hidden');
    expect(send).toHaveBeenCalledExactlyOnceWith([expect.objectContaining({ id: 'a', value: 350 })]);
  });

  it('sends nothing when the page becomes visible, or when there is nothing new', () => {
    const send = vi.fn();
    reporter = createVitalsReporter(send);
    reporter.add(metric('a', 100));
    setVisibility('visible');
    expect(send).not.toHaveBeenCalled();
    setVisibility('hidden');
    setVisibility('hidden');
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('stop() removes the listener', () => {
    const send = vi.fn();
    reporter = createVitalsReporter(send);
    reporter.add(metric('a', 100));
    reporter.stop();
    setVisibility('hidden');
    expect(send).not.toHaveBeenCalled();
  });
});
