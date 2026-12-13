/**
 * Demo helper: counts the listeners currently attached to `window`, so a
 * leaking Effect is visible on screen (Lab 4). Patches add/removeEventListener;
 * call the returned `uninstall` to restore them.
 */
type Listener = () => void;

export interface ListenerCounter {
  count: () => number;
  byType: () => Record<string, number>;
  subscribe: (listener: Listener) => () => void;
  uninstall: () => void;
}

export function installWindowListenerCounter(types: readonly string[]): ListenerCounter {
  const originalAdd = window.addEventListener;
  const originalRemove = window.removeEventListener;
  const active = new Map<string, Set<EventListenerOrEventListenerObject>>();
  const subscribers = new Set<Listener>();
  const notify = () => queueMicrotask(() => subscribers.forEach((s) => s()));

  window.addEventListener = function (
    this: Window,
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ) {
    if (types.includes(type)) {
      const set = active.get(type) ?? new Set();
      set.add(listener);
      active.set(type, set);
      notify();
    }
    return originalAdd.call(this, type, listener, options);
  } as typeof window.addEventListener;

  window.removeEventListener = function (
    this: Window,
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions,
  ) {
    if (active.get(type)?.delete(listener)) notify();
    return originalRemove.call(this, type, listener, options);
  } as typeof window.removeEventListener;

  return {
    count: () => [...active.values()].reduce((sum, set) => sum + set.size, 0),
    byType: () => Object.fromEntries(types.map((t) => [t, active.get(t)?.size ?? 0])),
    subscribe: (listener) => {
      subscribers.add(listener);
      return () => subscribers.delete(listener);
    },
    uninstall: () => {
      window.addEventListener = originalAdd;
      window.removeEventListener = originalRemove;
    },
  };
}
