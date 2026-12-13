import { useEffect, useState } from 'react';
import { api, isAbortError } from '@shared/api';
import type { AsyncState, Order } from '@shared/types';
import { parseOrders } from './parseOrders';

export type OrdersEndpoint = '/api/orders' | '/api/broken';

interface UseOrdersResult {
  state: AsyncState<Order[]>;
  reload: () => void;
}

/**
 * A custom Hook with an explicit, typed contract: in goes an endpoint, out
 * comes an AsyncState<Order[]> and a reload function. Callers can't read
 * `data` without checking `status` first.
 *
 * (The Effect, AbortController and cleanup are the topic of Lab 4.)
 */
export function useOrders(endpoint: OrdersEndpoint = '/api/orders'): UseOrdersResult {
  const [result, setResult] = useState<{ key: string; state: AsyncState<Order[]> } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const requestKey = `${endpoint}#${attempt}`;

  useEffect(() => {
    const controller = new AbortController();
    api.getJson(endpoint, controller.signal).then(
      (json) => {
        try {
          setResult({ key: requestKey, state: { status: 'success', data: parseOrders(json) } });
        } catch (error) {
          setResult({ key: requestKey, state: { status: 'error', error: toError(error) } });
        }
      },
      (error: unknown) => {
        if (!isAbortError(error)) setResult({ key: requestKey, state: { status: 'error', error: toError(error) } });
      },
    );
    return () => controller.abort();
  }, [endpoint, requestKey]);

  // Loading is derived: if the stored result is for another request, we're loading.
  const state: AsyncState<Order[]> = result?.key === requestKey ? result.state : { status: 'loading' };
  return { state, reload: () => setAttempt((n) => n + 1) };
}

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}
