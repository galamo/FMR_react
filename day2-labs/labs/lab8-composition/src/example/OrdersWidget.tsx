import { useState } from 'react';
import { Button } from '@shared/ui/Button';
import { formatMoney } from '@shared/money';
import { Disclosure, Panel } from './panel-kit';
import { useAcmeOrders } from './useAcmeOrders';

/** Our own widget, in the host's main root. Same kit, same public entry as the other team. */
export function OrdersWidget() {
  const { orders, error } = useAcmeOrders();
  const [showAll, setShowAll] = useState(false); // the parent CONTROLS the Disclosure below
  const pending = (orders ?? []).filter((o) => o.status === 'pending' || o.status === 'paid');

  return (
    <Panel density="compact">
      <Panel.Header extra={<span className="badge">{pending.length} to ship</span>}>Orders to ship</Panel.Header>
      <Panel.Body>
        {error && <p role="alert">{error}</p>}
        {!orders && !error && <p className="muted">Loading…</p>}
        <ul className="list-plain" aria-label="Orders to ship">
          {pending.slice(0, 3).map((o) => (
            <li key={o.id}>
              {o.id} · {o.customer} · {formatMoney(o.total)}
            </li>
          ))}
        </ul>
        {pending.length > 3 && (
          <Disclosure summary={`${pending.length - 3} more`} open={showAll} onOpenChange={setShowAll}>
            <ul className="list-plain">
              {pending.slice(3).map((o) => (
                <li key={o.id}>
                  {o.id} · {o.customer}
                </li>
              ))}
            </ul>
          </Disclosure>
        )}
      </Panel.Body>
      <Panel.Actions>
        <Button onClick={() => setShowAll((v) => !v)}>{showAll ? 'Show fewer' : 'Show all'}</Button>
      </Panel.Actions>
    </Panel>
  );
}
