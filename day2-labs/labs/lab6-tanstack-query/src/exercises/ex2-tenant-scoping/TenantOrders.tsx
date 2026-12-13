/**
 * Exercise 2: scope the cache by tenant (stretch-safe).
 *
 * Bug reports:
 *  - "I switched from Acme to Globex and still saw Acme's orders under the Globex heading."
 *  - "After I signed out, Acme's orders were still in memory (open the Devtools)."
 *
 * 1. queries.ts: tenant-first key, staleTime + gcTime with a comment, pass the signal.
 * 2. Sign out: remove EVERYTHING cached for that tenant:
 *      queryClient.removeQueries({ queryKey: ['tenant', tenantId] })
 * Done when: npm run test:lab6 -- ex2  passes.
 */
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { TENANT_NAMES, TENANTS, type TenantId } from '@shared/contracts/day2';
import { Button } from '@shared/ui/Button';
import { tenantOrderQueries } from './queries';

export function TenantOrders() {
  const [tenantId, setTenantId] = useState<TenantId>('acme');
  const [signedIn, setSignedIn] = useState(true);

  if (!signedIn) {
    return (
      <div className="stack">
        <p>Signed out.</p>
        <Button onClick={() => setSignedIn(true)}>Sign in again</Button>
      </div>
    );
  }

  return (
    <div className="stack">
      <div className="row">
        <label className="row">
          Tenant
          <select value={tenantId} onChange={(e) => setTenantId(e.target.value as TenantId)}>
            {TENANTS.map((t) => (
              <option key={t} value={t}>
                {TENANT_NAMES[t]}
              </option>
            ))}
          </select>
        </label>
        <Button onClick={() => setSignedIn(false)}>Sign out</Button>
      </div>
      <h3>{TENANT_NAMES[tenantId]} orders</h3>
      <OrderList tenantId={tenantId} />
    </div>
  );
}

function OrderList({ tenantId }: { tenantId: TenantId }) {
  const query = useQuery(tenantOrderQueries.list(tenantId));
  if (query.isPending) return <p className="muted">Loading {TENANT_NAMES[tenantId]} orders…</p>;
  if (query.isError) return <p role="alert">Could not load: {query.error.message}</p>;
  return (
    <ul className="list-plain" aria-label="Orders">
      {query.data.map((o) => (
        <li key={o.id}>
          {o.id} · {o.customer} · {o.status}
        </li>
      ))}
    </ul>
  );
}
