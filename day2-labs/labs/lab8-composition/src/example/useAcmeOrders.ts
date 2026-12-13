import { useEffect, useState } from 'react';
import { api } from '@shared/api';
import type { Order } from '@shared/types';

/** Small loader for the demo widgets (Lab 6 would use a query). */
export function useAcmeOrders() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    api.listOrders({ tenantId: 'acme' }, controller.signal).then(setOrders, (e: unknown) => {
      if (!controller.signal.aborted) setError(e instanceof Error ? e.message : 'Failed');
    });
    return () => controller.abort();
  }, []);
  return { orders, error };
}
