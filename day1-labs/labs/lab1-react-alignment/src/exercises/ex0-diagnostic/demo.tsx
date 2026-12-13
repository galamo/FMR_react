import { products } from '@shared/data/products';
import { ProductPage } from './ProductPage';

export default function Ex0Demo() {
  return (
    <div className="stack">
      <div className="callout callout-info">
        Diagnostic: answer the questions in <code>DIAGNOSTIC.md</code>, then fix the cart badge.
      </div>
      <ProductPage products={products.slice(0, 4)} />
    </div>
  );
}
