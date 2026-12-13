import { useCallback, useEffect, useState } from 'react';
import { api, isAbortError } from '@shared/api';
import type { TenantId } from '@shared/contracts/day2';
import type { Order } from '@shared/types';

export type OrdersState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; orders: Order[] };

/**
 * SERVER state, fetched with a plain Effect (the Day 1 way). It has one owner: this hook.
 * Lab 6 replaces it with TanStack Query, which adds caching, dedupe and refetching.
 */
export function useTenantOrders(tenantId: TenantId): { state: OrdersState; reload: () => void } {
  const [result, setResult] = useState<{ key: string; state: OrdersState } | null>(null);
  const [version, setVersion] = useState(0);
  const key = `${tenantId}:${version}`;

  useEffect(() => {
    const controller = new AbortController();
    api.listOrders({ tenantId }, controller.signal).then(
      (orders) => setResult({ key, state: { status: 'success', orders } }),
      (error: unknown) => {
        if (!isAbortError(error)) setResult({ key, state: { status: 'error', message: error instanceof Error ? error.message : 'Failed' } });
      },
    );
    return () => controller.abort();
  }, [tenantId, key]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  // Derived "loading": the stored result belongs to an older request.
  const state: OrdersState = result && result.key === key ? result.state : { status: 'loading' };
  return { state, reload };
}
