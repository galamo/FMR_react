import { useQuery } from '@tanstack/react-query';
import { LOW_STOCK_THRESHOLD, TENANT_NAMES, type TenantId } from '@shared/contracts/day2';
import { productQueries } from './queries/products';

/**
 * Another widget, another React root, the SAME query (same key) → the same cache entry.
 * `select` derives what this widget needs; it re-renders only when that result changes.
 */
export function LowStockWidget({ tenantId }: { tenantId: TenantId }) {
  const lowStock = useQuery({
    ...productQueries.list(tenantId),
    select: (products) => products.filter((p) => p.stock < LOW_STOCK_THRESHOLD),
  });

  return (
    <section className="stack" aria-label="Low stock">
      <strong>Low stock · {TENANT_NAMES[tenantId]}</strong>
      {lowStock.isPending && <p className="muted">Loading…</p>}
      {lowStock.isError && <p role="alert">Could not load: {lowStock.error.message}</p>}
      {lowStock.data && (
        <>
          <p className="big-number" style={{ margin: 0 }} aria-label="Low-stock products">
            {lowStock.data.length}
          </p>
          <ul className="list-plain small">
            {lowStock.data.map((p) => (
              <li key={p.sku}>
                {p.name}: <strong>{p.stock}</strong> left
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
