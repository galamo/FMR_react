/**
 * Calls to the "server side" of this lab (the Express lab API):
 *
 *   GET  /api/catalog/page      → HTML rendered on the server by ProductListServer (api/domain/catalog.tsx)
 *   POST /api/catalog/products  → the "server function" that adds a product
 *   GET  /api/catalog/products  → plain JSON, used by the client-fetch page
 */
import { getJson, postJson } from '@shared/api';
import type { CatalogProduct, ServerRenderedPage } from '@shared/contracts/syllabus';

export function fetchServerPage(): Promise<ServerRenderedPage> {
  // Never reject: the page reads this promise with use(), and a rejection would need an error boundary.
  return (getJson('/api/catalog/page') as Promise<ServerRenderedPage>).catch((error: unknown) => ({
    html: `<p>Could not reach the server: ${error instanceof Error ? error.message : 'unknown error'}</p>`,
    renderedAt: '',
    productCount: 0,
  }));
}

export function fetchProductsJson(signal?: AbortSignal): Promise<CatalogProduct[]> {
  return getJson('/api/catalog/products', { signal }) as Promise<CatalogProduct[]>;
}

/**
 * The "server function". In Next.js this file would start with "use server" and the form would
 * call it directly; the framework turns the call into a POST. Here we make that POST ourselves.
 */
export async function addProduct(formData: FormData): Promise<void> {
  const name = String(formData.get('name') ?? '').trim();
  if (!name) return;
  await postJson('/api/catalog/products', { name });
}
