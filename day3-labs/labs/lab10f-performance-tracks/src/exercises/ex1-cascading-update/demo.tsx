import { useState } from 'react';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { CommitPanel, createRenderLog, Measured } from '@shared/perf/renderLog';
import { CartTotal, type CartItem } from './CartTotal';

export default function Ex1Demo() {
  const [log] = useState(createRenderLog);
  const [items, setItems] = useState<CartItem[]>([{ sku: 'headphones', price: 80, quantity: 1 }]);
  return (
    <>
      <Card title="Cart" actions={<Button onClick={() => setItems([...items, { sku: `cable-${items.length}`, price: 12, quantity: 1 }])}>Add a cable</Button>}>
        <Measured log={log} id="CartTotal">
          <CartTotal items={items} />
        </Measured>
      </Card>
      <CommitPanel log={log} />
    </>
  );
}
