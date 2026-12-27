import { useEffect, useState } from 'react';
import { orders } from '@shared/data/orders';
import { formatMoney } from '@shared/money';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { openConnection, useConnections } from './connections';

export type TabId = 'orders' | 'notes' | 'live';

const TABS: readonly { id: TabId; label: string }[] = [
  { id: 'orders', label: 'Orders' },
  { id: 'notes', label: 'Notes' },
  { id: 'live', label: 'Live feed' },
];

export function TabBar({ tab, onChange }: { tab: TabId; onChange: (tab: TabId) => void }) {
  return (
    <nav className="tabs" aria-label="Workspace">
      {TABS.map(({ id, label }) => (
        <Button key={id} aria-current={tab === id ? 'page' : undefined} onClick={() => onChange(id)}>
          {label}
        </Button>
      ))}
    </nav>
  );
}

/** Keeps React state: the filter text. */
export function OrdersTab() {
  const [filter, setFilter] = useState('');
  const visible = orders.filter((order) => order.customer.toLowerCase().includes(filter.toLowerCase()));

  return (
    <Card title="Orders">
      <label className="row">
        Customer
        <input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Try: ada" />
      </label>
      <ul className="list-plain" style={{ marginTop: '0.75rem' }}>
        {visible.map((order) => (
          <li key={order.id} className="row">
            <code>{order.id}</code> {order.customer} <span className="badge">{formatMoney(order.total)}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/** Keeps DOM state: the textarea is uncontrolled, so only the DOM node knows the draft. */
export function NotesTab() {
  return (
    <Card title="Notes">
      <label className="stack">
        Note for the warehouse
        <textarea rows={4} placeholder="Type half a sentence, then switch tabs" />
      </label>
    </Card>
  );
}

/** Has an Effect: one connection while the tab is on screen. */
export function LiveTab() {
  const [received, setReceived] = useState(0);

  useEffect(() => openConnection('Live feed', () => setReceived((n) => n + 1)), []);

  return (
    <Card title="Live feed">
      <p>
        Messages received: <span className="big-number">{received}</span>
      </p>
    </Card>
  );
}

/** Always on screen, so you can watch what happens to a tab you can't see. */
export function ConnectionMonitor() {
  const { open, log } = useConnections();
  return (
    <Card title="Connection monitor">
      <p>
        Open connections: <span className="big-number" data-testid="open-connections">{open}</span>
      </p>
      <ol className="small muted" style={{ margin: 0, paddingLeft: '1.25rem' }}>
        {log.map((line, i) => (
          <li key={log.length - i}>{line}</li>
        ))}
      </ol>
    </Card>
  );
}
