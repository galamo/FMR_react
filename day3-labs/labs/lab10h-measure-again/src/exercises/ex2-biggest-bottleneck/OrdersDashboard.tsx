import { useState } from 'react';
import { Card } from '@shared/ui/Card';
import { OrdersTable, RevenueChart, Toolbar } from './parts';

// TODO 1: record a few letters in the React Profiler. Write the name of the slowest part here.
export const BIGGEST: 'Toolbar' | 'OrdersTable' | 'RevenueChart' | '' = '';

// TODO 2: fix only that part. Ask first: why did it render, and which prop is new every time?
// The other two parts are fast enough, or really need the search text.
export function OrdersDashboard() {
  const [search, setSearch] = useState('');
  const [currency, setCurrency] = useState('USD');

  return (
    <Card title="Orders">
      <Toolbar search={search} onSearch={setSearch} currency={currency} onCurrency={setCurrency} />
      <OrdersTable search={search} />
      <RevenueChart options={{ currency, color: 'blue' }} />
    </Card>
  );
}
