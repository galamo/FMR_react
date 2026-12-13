/**
 * Calls `callback` every `delayMs` milliseconds.
 *
 * Contract:
 *  - Always calls the LATEST callback (no stale closures), without restarting the timer
 *    when only the callback changes.
 *  - `delayMs: null` pauses the interval.
 *  - Changing `delayMs` restarts the interval with the new delay.
 *  - Clears the interval on unmount.
 */
export function useInterval(callback: () => void, delayMs: number | null): void {
  void callback;
  void delayMs;
  throw new Error('TODO(ex2): implement useInterval');
}
