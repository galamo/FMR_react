/**
 * Listens to a `window` event for the lifetime of the component.
 *
 * Contract:
 *  - `handler` receives the correctly typed event (e.g. KeyboardEvent for 'keydown').
 *  - Always calls the LATEST handler, but subscribes only once per event type
 *    (a new handler on every render must NOT re-subscribe).
 *  - Removes the listener on unmount (or when `type` changes).
 */
export function useEventListener<K extends keyof WindowEventMap>(type: K, handler: (event: WindowEventMap[K]) => void): void {
  void type;
  void handler;
  throw new Error('TODO(ex2): implement useEventListener');
}
