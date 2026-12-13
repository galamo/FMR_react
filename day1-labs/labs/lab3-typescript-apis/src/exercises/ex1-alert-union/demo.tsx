import { useState } from 'react';
import { Alert } from './Alert';

export default function Ex1Demo() {
  const [log, setLog] = useState<string[]>([]);
  const add = (message: string) => setLog((l) => [message, ...l].slice(0, 5));

  return (
    <div className="grid-2">
      <div className="stack">
        <Alert type="success" title="Order saved" autoClose={4000}>
          This one closes after 4 seconds.
        </Alert>
        <Alert type="error" title="Payment failed" onRetry={() => add('retry clicked')}>
          The card was declined.
        </Alert>
        <Alert type="warning" title="Low stock: Wireless Mouse" actionLabel="Reorder" onAction={() => add('reorder clicked')} />
        <Alert type="info" title="Tip">
          Press <kbd>/</kbd> to search.
        </Alert>
      </div>
      <div className="card stack">
        <h2>Event log</h2>
        <ul className="small">
          {log.map((entry, i) => (
            <li key={i}>{entry}</li>
          ))}
        </ul>
        <p className="small muted">
          The page looks fine. The bug is in the <em>types</em>: open <code>Alert.type-test.tsx</code> and run{' '}
          <code>npm run typecheck:lab3</code>.
        </p>
      </div>
    </div>
  );
}
