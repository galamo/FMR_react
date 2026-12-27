import { useState } from 'react';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { busyWait, Heartbeat } from '@shared/ui/perf';
import { processInChunks } from './processInChunks';

const ORDERS = Array.from({ length: 400 }, (_, i) => i + 1);

export default function Ex2Demo() {
  const [checked, setChecked] = useState(0);
  return (
    <Card title="Check the orders" actions={<Heartbeat />}>
      <Button
        onClick={() =>
          processInChunks(ORDERS, (order) => {
            busyWait(2);
            setChecked(order);
          })
        }
      >
        Check {ORDERS.length} orders
      </Button>
      <p>{checked} checked. The dot must keep moving, and the number must grow step by step.</p>
    </Card>
  );
}
