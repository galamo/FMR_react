import type { ReactNode } from 'react';
import { products } from '@shared/data/products';
import { formatMoney } from '@shared/money';
import type { Product, ProductCategory } from '@shared/types';
import { Button } from '@shared/ui/Button';
import './catalog.css';

const ICONS: Record<ProductCategory, string> = { audio: '🎧', cables: '🔌', storage: '💾', accessories: '⌨️' };

export const catalog = products.slice(0, 8);

export function findProduct(sku: string): Product {
  const product = catalog.find((p) => p.sku === sku);
  if (!product) throw new Error(`Unknown product ${sku}`);
  return product;
}

/** The coloured tile that stands in for a product photo. */
export function Photo({ product, large = false }: { product: Product; large?: boolean }) {
  return (
    <div className={`photo photo-${product.category}${large ? ' photo-large' : ''}`} aria-hidden="true">
      {ICONS[product.category]}
    </div>
  );
}

/** `photo` is a slot, so each demo decides how the photo is wrapped. */
export function ProductGrid({ onOpen, photo }: { onOpen: (sku: string) => void; photo: (product: Product) => ReactNode }) {
  return (
    <ul className="catalog">
      {catalog.map((product) => (
        <li key={product.sku}>
          <button type="button" className="tile" onClick={() => onOpen(product.sku)}>
            {photo(product)}
            <span>{product.name}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function ProductDetail({ product, photo, onBack }: { product: Product; photo: ReactNode; onBack: () => void }) {
  return (
    <article className="detail">
      {photo}
      <div className="stack">
        <h2>{product.name}</h2>
        <p className="big-number">{formatMoney(product.price)}</p>
        <p className="muted">
          {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'} · rated {product.rating}
        </p>
        <div>
          <Button onClick={onBack}>← Back to catalog</Button>
        </div>
      </div>
    </article>
  );
}
