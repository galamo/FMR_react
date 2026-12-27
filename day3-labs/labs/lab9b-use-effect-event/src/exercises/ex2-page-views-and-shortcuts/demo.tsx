import { useState } from 'react';
import { ProductPage, type PageView } from './ProductPage';

const SKUS = ['SKU-1001', 'SKU-1005', 'SKU-1009'];

export default function Ex2Demo() {
  const [sku, setSku] = useState('SKU-1001');
  const [views, setViews] = useState<PageView[]>([]);
  return (
    <>
      <label className="row">
        Product
        <select value={sku} onChange={(event) => setSku(event.target.value)}>
          {SKUS.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>
      <ProductPage sku={sku} logView={(view) => setViews((list) => [view, ...list])} />
      <p className="small muted">Switch product: each one should log one page view. Adding to the cart should log nothing.</p>
      <ol className="small">
        {views.map((view, i) => (
          <li key={views.length - i}>
            Viewed {view.sku} with {view.cartCount} in cart
          </li>
        ))}
      </ol>
    </>
  );
}
