/**
 * Diagnostic exercise (10 min, in pairs).
 * 1. Read this file and answer the 6 questions in DIAGNOSTIC.md.
 * 2. Then fix the one bug: the cart badge never updates.
 * Done when: npm run test:lab1 -- ex0  passes.
 */
import { useState, type ReactNode } from 'react';
import { formatMoney, multiplyMoney } from '@shared/money';
import type { Product } from '@shared/types';
import { Button } from '@shared/ui/Button';

export function Layout({ header, children }: { header: ReactNode; children: ReactNode }) {
  return (
    <div className="stack">
      <header className="row" style={{ justifyContent: 'space-between' }}>
        <h2>ShopOps store</h2>
        {header}
      </header>
      <div className="grid-2">{children}</div>
    </div>
  );
}

export function CartBadge({ initialCount }: { initialCount: number }) {
  const [count] = useState(initialCount);
  return (
    <span role="status" aria-label="Cart" className="badge">
      🛒 {count} items
    </span>
  );
}

function AddToCartButton({ label, disabled, onAdd }: { label: string; disabled: boolean; onAdd: () => void }) {
  return (
    <Button variant="primary" disabled={disabled} onClick={onAdd}>
      {label}
    </Button>
  );
}

function ProductCard({ product, onAdd }: { product: Product; onAdd: (quantity: number) => void }) {
  const [quantity, setQuantity] = useState(1);
  const isOutOfStock = product.stock === 0;
  const lineTotal = multiplyMoney(product.price, quantity);

  return (
    <article className="card stack">
      <h3>{product.name}</h3>
      <p className="muted small">{formatMoney(product.price)} each</p>
      <label className="row small">
        Quantity
        <input
          type="number"
          min={1}
          max={10}
          value={quantity}
          onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
          style={{ width: '4rem' }}
        />
      </label>
      <p className="small">Line total: {formatMoney(lineTotal)}</p>
      <AddToCartButton
        label={isOutOfStock ? `${product.name} is out of stock` : `Add ${product.name} to cart`}
        disabled={isOutOfStock}
        onAdd={() => onAdd(quantity)}
      />
    </article>
  );
}

export function ProductPage({ products }: { products: readonly Product[] }) {
  const [cartCount, setCartCount] = useState(0);

  return (
    <Layout header={<CartBadge initialCount={cartCount} />}>
      {products.map((product) => (
        <ProductCard key={product.sku} product={product} onAdd={(quantity) => setCartCount((c) => c + quantity)} />
      ))}
    </Layout>
  );
}
