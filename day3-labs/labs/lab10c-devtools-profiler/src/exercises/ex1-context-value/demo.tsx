import { useState } from 'react';
import { Card } from '@shared/ui/Card';
import { CommitPanel, createRenderLog, Measured } from '@shared/perf/renderLog';
import { AddButton, CartBadge } from './CartParts';
import { CartProvider } from './CartProvider';

export default function Ex1Demo() {
  const [log] = useState(createRenderLog);
  return (
    <>
      <Card title="Cart">
        <Measured log={log} id="Cart">
          <CartProvider>
            <CartBadge />
            <AddButton />
          </CartProvider>
        </Measured>
        <p className="demo-note">Record a few clock ticks. A tick should cost almost nothing: the badge (40 ms) has nothing new to show.</p>
      </Card>
      <CommitPanel log={log} />
    </>
  );
}
