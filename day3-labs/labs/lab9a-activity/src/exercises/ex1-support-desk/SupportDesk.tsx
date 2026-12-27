import { useEffect, useState } from 'react';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { subscribeToStock } from './stockFeed';

type PanelId = 'reply' | 'refund' | 'stock';

const PANELS: readonly { id: PanelId; label: string }[] = [
  { id: 'reply', label: 'Reply' },
  { id: 'refund', label: 'Refund' },
  { id: 'stock', label: 'Stock' },
];

function ReplyPanel() {
  return (
    <label className="stack">
      Reply to customer
      <textarea rows={3} />
    </label>
  );
}

function RefundPanel() {
  const [percent, setPercent] = useState(100);
  return (
    <label className="row">
      Refund percent
      <input type="number" value={percent} onChange={(event) => setPercent(Number(event.target.value))} />
    </label>
  );
}

function StockPanel() {
  const [stock, setStock] = useState(40);

  // TODO 2: this feed is never closed.
  useEffect(() => {
    subscribeToStock(setStock);
  }, []);

  return <p>Units left: {stock}</p>;
}

export function SupportDesk() {
  const [panel, setPanel] = useState<PanelId>('reply');

  return (
    <Card title="Support desk · ORD-2043">
      <div className="tabs">
        {PANELS.map(({ id, label }) => (
          <Button key={id} aria-current={panel === id ? 'page' : undefined} onClick={() => setPanel(id)}>
            {label}
          </Button>
        ))}
      </div>
      <div style={{ marginTop: '0.75rem' }}>
        {/* TODO 1: agents lose their half-written reply when they check the stock. */}
        {panel === 'reply' && <ReplyPanel />}
        {panel === 'refund' && <RefundPanel />}
        {panel === 'stock' && <StockPanel />}
      </div>
    </Card>
  );
}
