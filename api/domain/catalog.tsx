/**
 * Lab 17 · Server Components, simulated with the lab API.
 *
 * The product list lives ONLY here, in the API process (it resets when `npm run api` restarts).
 *
 *   GET  /api/catalog/products   → JSON (what a client component fetches in useEffect)
 *   POST /api/catalog/products   → "server function": add a product, { name }
 *   GET  /api/catalog/page       → HTML rendered on the server by `ProductListServer`
 *
 * `ProductListServer` is a React component that runs ONLY on the server: it reads the data
 * directly (no fetch, no useEffect, no loading state) and its code never reaches the browser.
 * Real Server Components need a framework (Next.js App Router). This keeps the same idea
 * with react-dom/server inside the Express API, so it runs in the lab without a new toolchain.
 */
import { renderToString } from 'react-dom/server';
import type { CatalogProduct, ServerRenderedPage } from '../../shared/contracts/syllabus';
import { HttpError, readString } from '../http';

const products: CatalogProduct[] = [
  { id: 'p1', name: 'Pencil' },
  { id: 'p2', name: 'Notebook' },
];

export function listProducts(): CatalogProduct[] {
  return [...products];
}

export function addProduct(body: unknown): CatalogProduct {
  const name = readString(body, 'name');
  if (!name) throw new HttpError(400, 'name is required');
  const created = { id: `p${Date.now()}`, name };
  products.push(created);
  return created;
}

/** Async "server component": awaits its data directly, then renders. */
async function loadProducts(): Promise<CatalogProduct[]> {
  return listProducts(); // in a real app: a database query, with secrets that never reach the browser
}

function ProductListServer({ items, renderedAt }: { items: readonly CatalogProduct[]; renderedAt: string }) {
  return (
    <section data-server-component="ProductListServer">
      <ul>
        {items.map((p) => (
          <li key={p.id}>{p.name}</li>
        ))}
      </ul>
      <p>
        <small>Rendered on the server at {renderedAt}</small>
      </p>
    </section>
  );
}

export async function renderProductPage(): Promise<ServerRenderedPage> {
  const items = await loadProducts();
  const renderedAt = new Date().toISOString().slice(11, 23);
  return { html: renderToString(<ProductListServer items={items} renderedAt={renderedAt} />), renderedAt, productCount: items.length };
}
