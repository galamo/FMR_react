import { ProductPage } from './ProductPage';

export default function Ex2Demo() {
  return (
    <>
      <ProductPage sku="SKU-1001" />
      <p className="small muted">
        Check your work: in DevTools → Network, reload and search all files (Cmd/Ctrl + F) for <code>supplierCostCents</code>. Before: found in{' '}
        <code>productsDb.ts</code>. After: not found.
      </p>
    </>
  );
}
