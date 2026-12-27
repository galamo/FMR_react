import { useState } from 'react';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { busyWait } from '@shared/ui/perf';
import { measureTrack } from './measureTrack';

function buildReport() {
  busyWait(80);
  return 42;
}

export default function Ex2Demo() {
  const [orders, setOrders] = useState<number | null>(null);
  return (
    <Card title="Report">
      <Button onClick={() => setOrders(measureTrack('Reports', 'Build report', buildReport))}>Build the report</Button>
      <p>{orders === null ? 'No report yet' : `${orders} orders in the report`}</p>
      <p className="demo-note">Record one click. Look for a track group named ShopOps, with a track named Reports.</p>
    </Card>
  );
}
