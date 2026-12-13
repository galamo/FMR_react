/**
 * HTTP client for the lab API (the Express server in ../api at the course root, started with `npm run api`).
 *
 * - Real `fetch` calls to /api/*. Vite proxies /api → http://localhost:4000, so they show up
 *   in DevTools → Network.
 * - The server waits 100–1200 ms by default, so responses can arrive out of order.
 * - Real AbortSignal support: aborting cancels the HTTP request (the server logs it).
 * - Demos and tests can shape the network per request with `configureApi`:
 *     configureApi({ latency: ({ params }) => (params.query === 'a' ? 1000 : 100) });
 *   The client sends the chosen delay in the `x-sim-latency` header and the server waits that long.
 *
 * In Vitest, `fetch` is replaced by an in-process transport that runs the same server routes
 * (test/setup.ts), so tests don't need the server running and can use fake timers.
 */
import type { CustomerPatch, OrderNote, ProductPatch, TenantId } from './contracts/day2';
import type { Customer, Order, OrderStatus, Product, ProductCategory, Task } from './types';

export interface ApiRequestInfo {
  /** e.g. `GET /orders?q`, handy for choosing a latency per endpoint. */
  endpoint: string;
  params: Readonly<Record<string, string | number>>;
}

export type LatencySetting =
  | number
  | readonly [min: number, max: number]
  | ((request: ApiRequestInfo) => number);

export interface ApiConfig {
  /** undefined = let the server pick its default delay for that endpoint. */
  latency: LatencySetting | undefined;
  /** 0 = never fail, 1 = always fail (the server answers 500). */
  failureRate: number;
}

export interface ApiStats {
  started: number;
  completed: number;
  aborted: number;
  failed: number;
}

/** Override with VITE_API_URL (e.g. http://localhost:4000) to skip the Vite proxy. */
const API_BASE: string = import.meta.env.VITE_API_URL ?? '';

const DEFAULT_CONFIG: ApiConfig = { latency: undefined, failureRate: 0 };
const EMPTY_STATS: ApiStats = { started: 0, completed: 0, aborted: 0, failed: 0 };

let config: ApiConfig = { ...DEFAULT_CONFIG };
let stats: ApiStats = { ...EMPTY_STATS };
const statsListeners = new Set<() => void>();

export function configureApi(partial: Partial<ApiConfig>): void {
  config = { ...config, ...partial };
}

export function getApiConfig(): ApiConfig {
  return config;
}

export function resetApi(): void {
  config = { ...DEFAULT_CONFIG };
  stats = { ...EMPTY_STATS };
  pendingFailures.length = 0;
  statsListeners.forEach((listener) => listener());
}

/** Snapshot of request counters (stable object until the next change). */
export function getApiStats(): ApiStats {
  return stats;
}

export function subscribeToApiStats(listener: () => void): () => void {
  statsListeners.add(listener);
  return () => statsListeners.delete(listener);
}

function bump(key: keyof ApiStats): void {
  stats = { ...stats, [key]: stats[key] + 1 };
  statsListeners.forEach((listener) => listener());
}

export class ApiError extends Error {
  /** HTTP status, or 0 when the server could not be reached. */
  readonly status: number;
  /** Per-field validation messages from a 422 answer, e.g. `{ name: 'Name is required' }`. */
  readonly fieldErrors?: Record<string, string>;
  constructor(message: string, status = 500, fieldErrors?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

/**
 * Make exactly the next request to `endpoint` fail with a 500 (the server is told so with the
 * `x-sim-fail` header). Endpoints are written like `PATCH /orders/:id` or `POST /orders/:id/notes`.
 * Used by tests and by the "fail the next save" toggles in the demos.
 */
const pendingFailures: string[] = [];
export function failNext(endpoint: string): void {
  pendingFailures.push(endpoint);
}

function takeFailure(endpoint: string): boolean {
  const index = pendingFailures.indexOf(endpoint);
  if (index === -1) return false;
  pendingFailures.splice(index, 1);
  return true;
}

function readFieldErrors(body: unknown): Record<string, string> | undefined {
  if (typeof body !== 'object' || body === null || !('fieldErrors' in body)) return undefined;
  const { fieldErrors } = body;
  if (typeof fieldErrors !== 'object' || fieldErrors === null) return undefined;
  return Object.fromEntries(Object.entries(fieldErrors).filter((entry): entry is [string, string] => typeof entry[1] === 'string'));
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

function resolveLatency(info: ApiRequestInfo): number | undefined {
  const { latency } = config;
  if (latency === undefined || typeof latency === 'number') return latency;
  if (typeof latency === 'function') return latency(info);
  const [min, max] = latency;
  return Math.round(min + Math.random() * (max - min));
}

export interface GetOptions {
  signal?: AbortSignal;
  /** Exact server delay for this one request (overrides configureApi). */
  latencyMs?: number;
  /** Name + params given to a `latency` function. Defaults to `GET <path>`. */
  info?: ApiRequestInfo;
}

/**
 * GET a JSON endpoint. The result is `unknown` on purpose, like `await response.json()`:
 * validate it, or use one of the typed `api.*` helpers below.
 */
export function getJson(path: string, options: GetOptions = {}): Promise<unknown> {
  return requestJson('GET', path, undefined, options);
}

/** PATCH a JSON body (Day 2 writes). Same contract as postJson. */
export function patchJson(path: string, body: unknown, options: GetOptions = {}): Promise<unknown> {
  return requestJson('PATCH', path, body, options);
}

/**
 * POST a JSON body and read the JSON answer (Labs 15 and 17). Like getJson, the result is
 * `unknown`; non-2xx answers throw an ApiError with the server's `{ error }` message.
 */
export function postJson(path: string, body: unknown, options: GetOptions = {}): Promise<unknown> {
  return requestJson('POST', path, body, options);
}

async function requestJson(
  method: 'GET' | 'POST' | 'PATCH',
  path: string,
  payload: unknown,
  { signal, latencyMs, info }: GetOptions,
): Promise<unknown> {
  const headers: Record<string, string> = { accept: 'application/json' };
  const hasBody = method === 'POST' || method === 'PATCH';
  if (hasBody) headers['content-type'] = 'application/json';
  const requestInfo = info ?? { endpoint: `${method} ${path}`, params: {} };
  const delay = latencyMs ?? resolveLatency(requestInfo);
  if (takeFailure(requestInfo.endpoint)) headers['x-sim-fail'] = '1';
  if (delay !== undefined) headers['x-sim-latency'] = String(delay);
  if (config.failureRate > 0) headers['x-sim-failure-rate'] = String(config.failureRate);

  bump('started');
  let response: Response;
  try {
    response = await fetch(API_BASE + path, {
      method,
      headers,
      signal,
      body: hasBody ? JSON.stringify(payload ?? {}) : undefined,
    });
  } catch (error) {
    if (isAbortError(error)) {
      bump('aborted');
      throw error;
    }
    bump('failed');
    throw new ApiError('Cannot reach the lab API. Start it in another terminal: npm run api', 0);
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch (error) {
    if (isAbortError(error)) {
      bump('aborted');
      throw error;
    }
    bump('failed');
    throw new ApiError(`${path}: the response was not JSON (is the API running?)`, response.status);
  }

  if (!response.ok) {
    bump('failed');
    const message =
      typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string' ? body.error : `HTTP ${response.status}`;
    throw new ApiError(message, response.status, readFieldErrors(body));
  }
  bump('completed');
  return body;
}

/** Typed helper for the endpoints below. The server owns the shape; the client trusts it here. */
function get<T>(path: string, info: ApiRequestInfo, signal?: AbortSignal): Promise<T> {
  return getJson(path, { signal, info }) as Promise<T>;
}

const q = (value: string) => encodeURIComponent(value);

export const api = {
  getOrders(signal?: AbortSignal): Promise<Order[]> {
    return get('/api/orders', { endpoint: 'GET /orders', params: {} }, signal);
  },
  /** Same data as getOrders, typed the way `await response.json()` really is: unknown. */
  getOrdersJson(signal?: AbortSignal): Promise<unknown> {
    return getJson('/api/orders', { signal, info: { endpoint: 'GET /orders (json)', params: {} } });
  },
  getOrder(id: string, signal?: AbortSignal): Promise<Order> {
    return get(`/api/orders/${q(id)}`, { endpoint: 'GET /orders/:id', params: { id } }, signal);
  },
  searchOrders(query: string, signal?: AbortSignal): Promise<Order[]> {
    return get(`/api/orders?q=${q(query)}`, { endpoint: 'GET /orders?q', params: { query } }, signal);
  },
  getProducts(signal?: AbortSignal): Promise<Product[]> {
    return get('/api/products', { endpoint: 'GET /products', params: {} }, signal);
  },
  searchProducts(query: string, signal?: AbortSignal): Promise<Product[]> {
    return get(`/api/products?q=${q(query)}`, { endpoint: 'GET /products?q', params: { query } }, signal);
  },
  getTasks(signal?: AbortSignal): Promise<Task[]> {
    return get('/api/tasks', { endpoint: 'GET /tasks', params: {} }, signal);
  },
  getCustomers(signal?: AbortSignal): Promise<Customer[]> {
    return get('/api/customers', { endpoint: 'GET /customers', params: {} }, signal);
  },
  getCustomer(id: string, signal?: AbortSignal): Promise<Customer> {
    return get(`/api/customers/${q(id)}`, { endpoint: 'GET /customers/:id', params: { id } }, signal);
  },
  /** Generic JSON endpoint, e.g. `/api/products` or `/api/broken`. Validate the result before use. */
  getJson(url: string, signal?: AbortSignal): Promise<unknown> {
    return getJson(url, { signal, info: { endpoint: 'GET ' + url, params: { url } } });
  },

  // ---- Day 2 (Day 2 labs 5–8) -----------------------------------------------------------------
  listOrders(params: { tenantId: TenantId; status?: OrderStatus }, signal?: AbortSignal): Promise<Order[]> {
    const status = params.status ? `?status=${params.status}` : '';
    return get(`/api/t/${params.tenantId}/orders${status}`, { endpoint: 'GET /orders', params: { ...params } }, signal);
  },
  updateOrderStatus(tenantId: TenantId, orderId: string, status: OrderStatus, signal?: AbortSignal): Promise<Order> {
    return patchJson(`/api/t/${tenantId}/orders/${q(orderId)}`, { status }, {
      signal,
      info: { endpoint: 'PATCH /orders/:id', params: { tenantId, orderId, status } },
    }) as Promise<Order>;
  },
  listProducts(params: { tenantId: TenantId; category?: ProductCategory }, signal?: AbortSignal): Promise<Product[]> {
    const category = params.category ? `?category=${params.category}` : '';
    return get(`/api/t/${params.tenantId}/products${category}`, { endpoint: 'GET /products', params: { ...params } }, signal);
  },
  updateProduct(tenantId: TenantId, sku: string, patch: ProductPatch, signal?: AbortSignal): Promise<Product> {
    return patchJson(`/api/t/${tenantId}/products/${q(sku)}`, patch, {
      signal,
      info: { endpoint: 'PATCH /products/:sku', params: { tenantId, sku } },
    }) as Promise<Product>;
  },
  restockProduct(tenantId: TenantId, sku: string, quantity: number, signal?: AbortSignal): Promise<Product> {
    return postJson(`/api/t/${tenantId}/products/${q(sku)}/restock`, { quantity }, {
      signal,
      info: { endpoint: 'POST /products/:sku/restock', params: { tenantId, sku, quantity } },
    }) as Promise<Product>;
  },
  updateCustomer(id: string, patch: CustomerPatch, signal?: AbortSignal): Promise<Customer> {
    return patchJson(`/api/customers/${q(id)}`, patch, { signal, info: { endpoint: 'PATCH /customers/:id', params: { id } } }) as Promise<Customer>;
  },
  listOrderNotes(orderId: string, signal?: AbortSignal): Promise<OrderNote[]> {
    return get(`/api/orders/${q(orderId)}/notes`, { endpoint: 'GET /orders/:id/notes', params: { orderId } }, signal);
  },
  addOrderNote(orderId: string, text: string, signal?: AbortSignal): Promise<OrderNote> {
    return postJson(`/api/orders/${q(orderId)}/notes`, { text }, {
      signal,
      info: { endpoint: 'POST /orders/:id/notes', params: { orderId } },
    }) as Promise<OrderNote>;
  },
  /** Reseed the server's in-memory database (Day 2 demos have a "Reset data" button). */
  resetData(): Promise<unknown> {
    return postJson('/api/__reset', {}, { info: { endpoint: 'POST /__reset', params: {} } });
  },
};
