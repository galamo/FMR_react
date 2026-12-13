import { QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { api, failNext } from '@shared/api';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { createQueryClient } from '../../example/queryClient';
import { OrderCountsWidget } from './OrderCountsWidget';
import { OrderStatusWidget } from './OrderStatusWidget';

export default function Ex1Demo() {
  const [client, setClient] = useState(createQueryClient);
  return (
    <Card
      title="Ex 1 · One widget updates another"
      actions={
        <>
          <Button onClick={() => failNext('PATCH /orders/:id')}>Fail the next status change</Button>
          <Button onClick={() => api.resetData().then(() => setClient(createQueryClient()))}>Reset data</Button>
        </>
      }
    >
      <QueryClientProvider client={client}>
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <OrderStatusWidget tenantId="acme" />
          <OrderCountsWidget tenantId="acme" />
        </div>
      </QueryClientProvider>
    </Card>
  );
}
