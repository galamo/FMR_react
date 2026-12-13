/**
 * Exercise 1: the reordered list.
 *
 * Bug report from the warehouse team: "I typed 12 for the USB-C cable, sorted
 * by stock, and now the 12 is next to a different product!"
 *
 * 1. Fill in the prediction table in PREDICTIONS.md BEFORE you change anything.
 * 2. Open the demo (npm run lab2 → Ex 1) and confirm with the render timeline.
 * 3. Fix it.
 * Done when: npm run test:lab2 -- ex1  passes.
 */
import { useState } from 'react';
import type { Product } from '@shared/types';
import { Button } from '@shared/ui/Button';
import { useRenderLog } from '../../example/useRenderLog';

type SortKey = 'name' | 'stock';

export function RestockList({ products }: { products: readonly Product[] }) {
  useRenderLog('RestockList');
  const [sortKey, setSortKey] = useState<SortKey>('name');

  const sorted = products.toSorted((a, b) => (sortKey === 'name' ? a.name.localeCompare(b.name) : a.stock - b.stock));

  return (
    <section className="card stack" aria-label="Restock list">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h2>Restock</h2>
        <div className="row">
          <Button aria-pressed={sortKey === 'name'} onClick={() => setSortKey('name')}>
            Sort by name
          </Button>
          <Button aria-pressed={sortKey === 'stock'} onClick={() => setSortKey('stock')}>
            Sort by stock (lowest first)
          </Button>
        </div>
      </div>
      <ul className="list-plain">
        {sorted.map((product, index) => (
          <RestockRow key={index} product={product} />
        ))}
      </ul>
    </section>
  );
}

function RestockRow({ product }: { product: Product }) {
  useRenderLog('RestockRow', product.sku);
  const [quantity, setQuantity] = useState('');

  return (
    <li className="row" style={{ justifyContent: 'space-between' }}>
      <span>
        <strong>{product.name}</strong> <span className="muted small">({product.sku})</span>
      </span>
      <span className="small">in stock: {product.stock}</span>
      <input
        type="number"
        min={0}
        aria-label={`Restock quantity for ${product.name}`}
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
        style={{ width: '6rem' }}
      />
    </li>
  );
}
