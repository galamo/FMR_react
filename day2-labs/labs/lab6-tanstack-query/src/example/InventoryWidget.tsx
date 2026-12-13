import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { failNext } from '@shared/api';
import { LOW_STOCK_THRESHOLD, PRODUCT_CATEGORIES, TENANT_NAMES, type TenantId } from '@shared/contracts/day2';
import { formatMoney } from '@shared/money';
import { Button } from '@shared/ui/Button';
import { productQueries, type CategoryFilter } from './queries/products';
import { useRestock } from './useRestock';

/**
 * Reads products ONLY from the query cache (no useState copy). Four states:
 *   isPending              → skeleton (first load, nothing in the cache yet)
 *   isError                → message + Retry
 *   data.length === 0      → empty state
 *   isFetching, !isPending → "Refreshing…" (background refetch; old data stays on screen)
 */
export function InventoryWidget({ tenantId }: { tenantId: TenantId }) {
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [failNextRestock, setFailNextRestock] = useState(false);
  const products = useQuery({
    ...productQueries.list(tenantId, category),
    // Switching category: keep showing the previous list (dimmed) instead of a skeleton.
    placeholderData: keepPreviousData,
  });
  const restock = useRestock(tenantId);

  return (
    <section className="stack" aria-label="Inventory">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <strong>Inventory · {TENANT_NAMES[tenantId]}</strong>
        {products.isFetching && !products.isPending && (
          <span className="badge" role="status">
            <span className="spinner" /> Refreshing…
          </span>
        )}
      </div>
      <div className="row">
        <label className="field">
          Category
          <select value={category} onChange={(e) => setCategory(e.target.value as CategoryFilter)}>
            <option value="all">All categories</option>
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="row small">
          <input type="checkbox" checked={failNextRestock} onChange={(e) => setFailNextRestock(e.target.checked)} />
          Make the next restock fail (see the rollback)
        </label>
      </div>

      {products.isPending && (
        <div className="stack" aria-label="Loading products">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton" style={{ height: '1.6rem' }} />
          ))}
        </div>
      )}
      {products.isError && (
        <p role="alert" className="callout callout-danger">
          Could not load products: {products.error.message} <Button onClick={() => products.refetch()}>Retry</Button>
        </p>
      )}
      {restock.isError && (
        <p role="alert" className="callout callout-danger">
          Restock failed, the stock was rolled back: {restock.error.message}
        </p>
      )}
      {products.data && products.data.length === 0 && <p className="muted">No products in this category for {TENANT_NAMES[tenantId]}.</p>}
      {products.data && products.data.length > 0 && (
        <table className={products.isPlaceholderData ? 'stale' : undefined}>
          <thead>
            <tr>
              <th scope="col">Product</th>
              <th scope="col" className="num">
                Price
              </th>
              <th scope="col" className="num">
                Stock
              </th>
              <th scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {products.data.map((p) => {
              const isRestocking = restock.isPending && restock.variables?.sku === p.sku;
              return (
                <tr key={p.sku}>
                  <td>{p.name}</td>
                  <td className="num">{formatMoney(p.price)}</td>
                  <td className="num">
                    {p.stock} {p.stock < LOW_STOCK_THRESHOLD && <span className="badge badge-warning">low</span>}
                  </td>
                  <td>
                    <Button
                      disabled={isRestocking}
                      onClick={() => {
                        if (failNextRestock) {
                          failNext('POST /products/:sku/restock');
                          setFailNextRestock(false);
                        }
                        restock.mutate({ sku: p.sku, quantity: 10 });
                      }}
                    >
                      {isRestocking ? 'Restocking…' : `+10 ${p.name}`}
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}
