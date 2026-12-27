'use client';

import { useEffect, useState } from 'react';
import { api } from '@shared/api';
import { formatMoney } from '@shared/money';
import type { AsyncState, Order } from '@shared/types';

/** Everything happens in the browser: load the JavaScript, render, fetch, render again. */
export function ClientOrders() {
  const [state, setState] = useState<AsyncState<Order[]>>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    api.getOrders(controller.signal).then(
      (data) => setState({ status: 'success', data }),
      (error: Error) => {
        if (!controller.signal.aborted) setState({ status: 'error', error });
      },
    );
    return () => controller.abort();
  }, []);

  if (state.status === 'error') return <p role="alert">{state.error.message}</p>;
  if (state.status !== 'success') return <p role="status">Loading orders…</p>;
  return (
    <ul className="list-plain">
      {state.data.map((order) => (
        <li key={order.id} className="row">
          <code>{order.id}</code> {order.customer} <span className="badge">{formatMoney(order.total)}</span>
        </li>
      ))}
    </ul>
  );
}
