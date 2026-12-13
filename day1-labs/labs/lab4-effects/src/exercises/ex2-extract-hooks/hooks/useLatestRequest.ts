import type { AsyncState } from '@shared/types';

/**
 * Runs `request(key, signal)` whenever `key` changes. Only the latest request
 * may update the state.
 *
 * Contract:
 *  - Returns { status: 'loading' } while the result for the CURRENT key has not arrived.
 *  - Aborts the previous request (via its AbortSignal) when `key` changes or on unmount.
 *  - An AbortError is not an error: it never produces { status: 'error' }.
 *  - Any other failure → { status: 'error', error: Error }.
 *  - `request` may be a new inline function on every render; that must NOT trigger a new request.
 *
 * Example:
 *   const state = useLatestRequest(query, (q, signal) => api.searchOrders(q, signal));
 */
export function useLatestRequest<K extends string | number, T>(
  key: K,
  request: (key: K, signal: AbortSignal) => Promise<T>,
): AsyncState<T> {
  void key;
  void request;
  throw new Error('TODO(ex2): implement useLatestRequest');
}
