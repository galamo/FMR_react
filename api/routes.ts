/**
 * Every endpoint of the lab API, in one table.
 *
 *   Shop (Labs 1, 3, 4)  /api/orders, /api/orders/:id, /api/products, /api/customers,
 *                        /api/customers/:id, /api/tasks, /api/broken
 *   Reports (Lab 5)      /api/reports/products
 *   Sales (Lab 6)        /api/sales/summary, /api/sales/top-products
 *   Day 2 (Day 2 labs 5–8)   /api/t/:tenantId/orders|products, PATCH /api/customers/:id,
 *                        /api/orders/:id/notes, POST /api/__reset   (mutable data: api/db.ts)
 *   Day 2 (Lab 9)        /api/finance/insurance
 *   Labs 12–20           /api/users, /api/posts, /api/notes, /api/title, /api/likes, /api/user,
 *                        /api/catalog/*, /api/vitals/users, /api/details
 *
 * Data comes from shared/data, the same files the labs use for their types and fixtures.
 */
import { INSURANCE_DEFAULT_DELAY_MS, INSURANCE_ENDPOINT, type InsuranceDetails } from '../shared/contracts/insurance';
import { orders } from '../shared/data/orders';
import { products } from '../shared/data/products';
import { tasks } from '../shared/data/tasks';
import { money } from '../shared/money';
import { addProduct, listProducts, renderProductPage } from './domain/catalog';
import {
  addNote,
  getCustomer,
  listNotes,
  listOrders,
  listProducts as listTenantProducts,
  parseTenant,
  restockProduct,
  updateCustomer,
  updateOrderStatus,
  updateProduct,
} from './domain/day2';
import { buildReport, parseReportFilters } from './domain/reports';
import { db, resetDb } from './db';
import { parseRegion, salesSummary, topProducts } from './domain/sales';
import { demoPosts, demoUsers, notesFor, parseNoteQuery, vitalsUsers } from './domain/syllabus';
import { HttpError, readString, type Route } from './http';

/** Default "network" for the shop endpoints: 100–1200 ms, so responses arrive out of order. */
const SHOP_LATENCY = [100, 1200] as const;

function matches(text: string, query: string): boolean {
  return text.toLowerCase().includes(query.trim().toLowerCase());
}

export const routes: readonly Route[] = [
  { method: 'GET', path: '/api/health', latency: 0, handle: () => ({ ok: true }) },

  // ---- Shop -------------------------------------------------------------------------
  {
    method: 'GET',
    path: '/api/orders',
    latency: SHOP_LATENCY,
    handle: ({ query }) => {
      const q = query.get('q');
      return q == null ? orders : orders.filter((o) => matches(o.id, q) || matches(o.customer, q));
    },
  },
  {
    method: 'GET',
    path: '/api/orders/:id',
    latency: SHOP_LATENCY,
    handle: ({ params }) => {
      const found = orders.find((o) => o.id === params.id);
      if (!found) throw new HttpError(404, `Order ${params.id} not found`);
      return found;
    },
  },
  {
    method: 'GET',
    path: '/api/products',
    latency: SHOP_LATENCY,
    handle: ({ query }) => {
      const q = query.get('q');
      return q == null ? products : products.filter((p) => matches(p.name, q) || matches(p.sku, q) || matches(p.category, q));
    },
  },
  // Customers come from the mutable db, so a PATCH (Day 2, Lab 7) is visible to every later GET.
  { method: 'GET', path: '/api/customers', latency: SHOP_LATENCY, handle: () => db.customers },
  {
    method: 'GET',
    path: '/api/customers/:id',
    latency: SHOP_LATENCY,
    handle: ({ params }) => getCustomer(params.id ?? ''),
  },
  { method: 'GET', path: '/api/tasks', latency: SHOP_LATENCY, handle: () => tasks },
  // Valid JSON in the wrong shape, for practising validation of unknown data (Lab 3).
  { method: 'GET', path: '/api/broken', latency: SHOP_LATENCY, handle: () => [{ sku: 42, title: 'not a product' }] },

  // ---- Reports (Lab 5): random 2–5 s, so the request sent first can come back last ----
  {
    method: 'GET',
    path: '/api/reports/products',
    latency: [2000, 5000],
    handle: ({ query, delayMs }) => buildReport(parseReportFilters(query), Number(query.get('requestId') ?? 0), delayMs),
  },

  // ---- Sales (Lab 6): ~1.2 s each, to make waterfalls visible -------------------------
  {
    method: 'GET',
    path: '/api/sales/summary',
    latency: [1200, 1500],
    handle: ({ query }) => salesSummary(parseRegion(query.get('region'))),
  },
  {
    method: 'GET',
    path: '/api/sales/top-products',
    latency: [1200, 1500],
    handle: ({ query }) => topProducts(parseRegion(query.get('region'))),
  },

  // ---- Lab 12 · effects + custom hook: 800 ms so loading and abort are visible ------------
  { method: 'GET', path: '/api/users', latency: 800, handle: () => demoUsers },
  { method: 'GET', path: '/api/posts', latency: 800, handle: () => demoPosts },

  // ---- Lab 14 · server state: all/empty/broken answer in 400 ms, slow in 2000 ms ----------
  {
    method: 'GET',
    path: '/api/notes',
    latency: (query) => (query.get('query') === 'slow' ? 2000 : 400),
    handle: ({ query }) => notesFor(parseNoteQuery(query.get('query'))),
  },

  // ---- Lab 15 · forms, optimistic UI, use() ---------------------------------------------
  {
    method: 'POST',
    path: '/api/title',
    latency: 600,
    handle: ({ body }) => {
      const title = readString(body, 'title');
      if (title === 'fail') throw new HttpError(500, 'Save failed');
      return { title };
    },
  },
  {
    method: 'POST',
    path: '/api/likes',
    latency: 800,
    status: 201,
    handle: ({ body }) => {
      const text = readString(body, 'text');
      if (!text || text === 'nope') throw new HttpError(422, 'rejected');
      return { id: crypto.randomUUID(), text };
    },
  },
  { method: 'GET', path: '/api/user', latency: 500, handle: () => ({ name: 'Ada' }) },

  // ---- Lab 17 · server components (simulated): the list lives in this process ------------
  { method: 'GET', path: '/api/catalog/products', latency: 300, handle: () => listProducts() },
  { method: 'POST', path: '/api/catalog/products', latency: 300, status: 201, handle: ({ body }) => addProduct(body) },
  { method: 'GET', path: '/api/catalog/page', latency: 300, handle: () => renderProductPage() },

  // ---- Lab 18 · web vitals: a slow, heavy page ------------------------------------------
  { method: 'GET', path: '/api/vitals/users', latency: 2200, handle: () => vitalsUsers },

  // ---- Lab 20 · data Suspense with use() -------------------------------------------------
  { method: 'GET', path: '/api/details', latency: 700, handle: () => ({ text: 'Loaded with use()' }) },

  // ---- Day 2 (Day 2 labs 5–8): tenant-scoped data and writes. Mutable: see api/db.ts --------
  { method: 'POST', path: '/api/__reset', latency: 0, handle: () => (resetDb(), { ok: true }) },
  {
    method: 'GET',
    path: '/api/t/:tenantId/orders',
    latency: [300, 800],
    handle: ({ params, query }) => listOrders(parseTenant(params.tenantId), query.get('status')),
  },
  {
    method: 'PATCH',
    path: '/api/t/:tenantId/orders/:id',
    latency: 600,
    handle: ({ params, body }) => updateOrderStatus(parseTenant(params.tenantId), params.id ?? '', body),
  },
  {
    method: 'GET',
    path: '/api/t/:tenantId/products',
    latency: [300, 800],
    handle: ({ params, query }) => listTenantProducts(parseTenant(params.tenantId), query.get('category')),
  },
  {
    method: 'PATCH',
    path: '/api/t/:tenantId/products/:sku',
    latency: 600,
    handle: ({ params, body }) => updateProduct(parseTenant(params.tenantId), params.sku ?? '', body),
  },
  {
    method: 'POST',
    path: '/api/t/:tenantId/products/:sku/restock',
    latency: 600,
    handle: ({ params, body }) => restockProduct(parseTenant(params.tenantId), params.sku ?? '', body),
  },
  { method: 'PATCH', path: '/api/customers/:id', latency: 700, handle: ({ params, body }) => updateCustomer(params.id ?? '', body) },
  { method: 'GET', path: '/api/orders/:id/notes', latency: 400, handle: ({ params }) => listNotes(params.id ?? '') },
  { method: 'POST', path: '/api/orders/:id/notes', latency: 900, status: 201, handle: ({ params, body }) => addNote(params.id ?? '', body) },

  // ---- Day 2, Lab 9 · use(): app.ts waits with setTimeout before sending the policy ----
  {
    method: 'GET',
    path: INSURANCE_ENDPOINT,
    latency: INSURANCE_DEFAULT_DELAY_MS,
    handle: ({ delayMs }): InsuranceDetails => ({
      policyNumber: 'DEMO-HOME-1042',
      policyholder: 'Maya Levi',
      insurer: 'Example Mutual',
      coverageType: 'Home insurance',
      monthlyPremium: money(12_900, 'ILS'),
      deductible: money(100_000, 'ILS'),
      coverageLimit: money(60_000_000, 'ILS'),
      renewalDate: '2027-07-01',
      delayMs,
    }),
  },
];
