import { useState } from 'react';
import { api, failNext } from '@shared/api';
import { products } from '@shared/data/products';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { ProductEditForm } from './ProductEditForm';

export default function Ex1Demo() {
  const [round, setRound] = useState(0);
  return (
    <Card
      title="Ex 1 · Accessible product edit form"
      actions={
        <>
          <Button onClick={() => failNext('PATCH /products/:sku')}>Fail the next save</Button>
          <Button onClick={() => api.resetData().then(() => setRound((r) => r + 1))}>Reset data</Button>
        </>
      }
    >
      <ProductEditForm key={round} product={products[0]!} />
      <p className="small muted">Try: empty name, price 0, a double-click on Save, and a failed save. Then try it with a screen reader or the keyboard only.</p>
    </Card>
  );
}
