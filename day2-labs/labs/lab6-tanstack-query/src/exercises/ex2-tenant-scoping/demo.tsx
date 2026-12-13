import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useState } from 'react';
import { configureApi } from '@shared/api';
import { Card } from '@shared/ui/Card';
import { createQueryClient } from '../../example/queryClient';
import { TenantOrders } from './TenantOrders';

export default function Ex2Demo() {
  const [client] = useState(createQueryClient);
  const [slow, setSlow] = useState(false);
  return (
    <Card
      title="Ex 2 · Scope the cache by tenant"
      actions={
        <label className="row small">
          <input
            type="checkbox"
            checked={slow}
            onChange={(e) => {
              setSlow(e.target.checked);
              configureApi({ latency: e.target.checked ? 2500 : undefined });
            }}
          />
          Slow network (2.5 s): switch tenant while loading
        </label>
      }
    >
      <QueryClientProvider client={client}>
        <TenantOrders />
        <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
      </QueryClientProvider>
      <p className="small muted">Open the Devtools (bottom-left flower) to see the keys, then sign out.</p>
    </Card>
  );
}
