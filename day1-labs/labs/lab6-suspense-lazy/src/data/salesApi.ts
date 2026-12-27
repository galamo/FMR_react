/**
 * Client for the sales endpoints of the lab API (api/routes.ts). Each call takes ~1.2 s on the server:
 *
 *   GET /api/sales/summary?region=north
 *   GET /api/sales/top-products?region=north
 *
 * Open DevTools → Network: with useEffect the two requests run one AFTER the other (waterfall);
 * with use() + Suspense they start at the same moment.
 */
import { getJson } from '@shared/api';
import type { Region, SalesSummary, TopProduct } from '@shared/contracts/sales';

export { REGIONS, type Region, type SalesSummary, type TopProduct } from '@shared/contracts/sales';

export function fetchSalesSummary(region: Region): Promise<SalesSummary> {
  return getJson(`/api/sales/summary?region=${region}`) as Promise<SalesSummary>;
}

export function fetchTopProducts(region: Region): Promise<TopProduct[]> {
  return getJson(`/api/sales/top-products?region=${region}`) as Promise<TopProduct[]>;
}

// ---------------------------------------------------------------------------
// use() needs a STABLE promise: creating a new one on every render would suspend forever.
// So promises are cached by key, outside React. (Frameworks and data libraries do this for you.)
// Consequence you can see in the Network tab: a region you already loaded is NOT requested again,
// until you press ↻ Refetch (new `version` → new key → new request).

const cache = new Map<string, Promise<unknown>>();

function cached<T>(key: string, create: () => Promise<T>): Promise<T> {
  let p = cache.get(key) as Promise<T> | undefined;
  if (!p) {
    p = create();
    cache.set(key, p);
    // Don't keep a failed request (e.g. the API was not running): the next render may try again.
    p.catch(() => cache.delete(key));
  }
  return p;
}

export function getSalesSummary(region: Region, version: number) {
  return cached(`summary:${region}:${version}`, () => fetchSalesSummary(region));
}

export async function getSummaryTest(){
  return new Promise((resolve, reject)=>{
    setTimeout(()=>{
     if( typeof resolve === 'function') resolve(1)
    }, 1000);
  })
}

export function getTopProducts(region: Region, version: number) {
  return cached(`top:${region}:${version}`, () => fetchTopProducts(region));
}
