import { Profiler, useState, type ProfilerOnRenderCallback } from 'react';
import { Card } from '@shared/ui/Card';
import { OrdersTable } from './OrdersTable';

// TODO: OrdersTable is memo, but it renders on every letter of the note.
// Record it with "Why did this render?". Three props changed. Make each one stable.
export function OrdersPage({ onRender }: { onRender: ProfilerOnRenderCallback }) {
  const [note, setNote] = useState('');
  const [status, setStatus] = useState('paid');
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <Card title="Orders">
      <div className="row">
        <label className="row">
          Note
          <input value={note} onChange={(event) => setNote(event.target.value)} />
        </label>
        <label className="row">
          Status
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option>paid</option>
            <option>pending</option>
          </select>
        </label>
        <span>Selected: {selected ?? 'none'}</span>
      </div>
      <Profiler id="OrdersTable" onRender={onRender}>
        <OrdersTable
          columns={[
            { key: 'id', label: 'Order' },
            { key: 'customer', label: 'Customer' },
          ]}
          filter={{ status }}
          onSelect={(id) => setSelected(id)}
        />
      </Profiler>
    </Card>
  );
}
