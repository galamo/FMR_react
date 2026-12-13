import { useEffect, useState } from 'react';
import { isAbortError } from '@shared/api';
import type { CatalogProduct } from '@shared/contracts/syllabus';
import { fetchProductsJson } from './server-side/catalog';

/**
 * ❌ for this kind of page: "use client" + useEffect.
 * The first HTML has no products. The browser downloads JS, renders an empty shell,
 * runs the Effect, fetches JSON, renders again. Data arrives after hydration.
 */
export function ClientFetchPage() {
  const [products, setProducts] = useState<CatalogProduct[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchProductsJson(controller.signal).then(setProducts, (e: unknown) => {
      if (!isAbortError(e)) setError(e instanceof Error ? e.message : String(e));
    });
    return () => controller.abort();
  }, []);

  return (
    <section className="card stack" aria-label="Client fetch">
      <h2>
        Products <span className="badge badge-danger">fetched in the browser</span>
      </h2>
      {error && <p className="callout callout-danger">Error: {error}</p>}
      {!error && !products && <p>Loading…</p>}
      {products && (
        <ul>
          {products.map((p) => (
            <li key={p.id}>{p.name}</li>
          ))}
        </ul>
      )}
      <div className="callout callout-info small">
        <strong>What the first HTML contained:</strong> <code>&lt;div id="root"&gt;&lt;/div&gt;</code>. No product names until the JS ran and the
        request came back. No form here: adding would need a hand-written fetch + refetch.
      </div>
    </section>
  );
}
