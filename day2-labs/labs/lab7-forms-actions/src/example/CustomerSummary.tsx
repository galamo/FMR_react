import { use } from 'react';
import type { Customer } from '@shared/types';

/** Reads a promise with use(): suspends until it resolves. The nearest <Suspense> shows the fallback. */
export function CustomerSummary({ customerPromise }: { customerPromise: Promise<Customer> }) {
  const customer = use(customerPromise);
  return (
    <dl className="stack" style={{ margin: 0 }} aria-label="Saved customer">
      <div>
        <dt className="muted small">Name</dt>
        <dd style={{ margin: 0 }}>{customer.name}</dd>
      </div>
      <div>
        <dt className="muted small">Email</dt>
        <dd style={{ margin: 0 }}>{customer.email}</dd>
      </div>
      <div>
        <dt className="muted small">Tier</dt>
        <dd style={{ margin: 0 }}>
          <span className="badge">{customer.tier}</span>
        </dd>
      </div>
    </dl>
  );
}
