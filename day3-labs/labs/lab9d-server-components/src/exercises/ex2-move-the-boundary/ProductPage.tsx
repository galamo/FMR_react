'use client';

import { useEffect, useState } from 'react';
import { formatMoney, money } from '@shared/money';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { reserve } from './actions';
import { findProduct } from './productsDb';

// TODO 1: make this an async Server Component. Because of 'use client', the browser downloads
// everything this file imports, including productsDb.ts with our supplier costs.
export function ProductPage({ sku }: { sku: string }) {
  const [product, setProduct] = useState<{ name: string; priceCents: number; stock: number } | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');

  useEffect(() => {
    void findProduct(sku).then(setProduct);
  }, [sku]);

  async function submit() {
    const result = await reserve(sku, quantity);
    setMessage(result.ok ? `Reserved. ${result.left} left` : result.error);
  }

  if (!product) return <p role="status">Loading product…</p>;
  return (
    <Card title={product.name}>
      <p className="big-number">{formatMoney(money(product.priceCents))}</p>
      <p>{product.stock} in stock</p>
      <div className="row">
        <label className="row">
          Quantity
          <input type="number" min={1} value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} />
        </label>
        <Button variant="primary" onClick={submit}>
          Reserve
        </Button>
      </div>
      <p role="status">{message}</p>
    </Card>
  );
}
