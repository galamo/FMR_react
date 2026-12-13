/**
 * Small, framework-free building blocks for the lab API.
 * Express (api/app.ts) and the in-process test transport (api/inProcessFetch.ts)
 * both use them, so the browser and the tests run exactly the same route code.
 */

export class HttpError extends Error {
  readonly status: number;
  /** Per-field validation messages, sent as `{ error, fieldErrors }` (usually with 422). */
  readonly fieldErrors?: Record<string, string>;
  constructor(status: number, message: string, fieldErrors?: Record<string, string>) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

/** The JSON body of an error answer. */
export function errorBody(error: unknown): { error: string; fieldErrors?: Record<string, string> } {
  const message = error instanceof Error ? error.message : 'Server error';
  return error instanceof HttpError && error.fieldErrors ? { error: message, fieldErrors: error.fieldErrors } : { error: message };
}

export interface RouteRequest {
  params: Readonly<Record<string, string>>;
  query: URLSearchParams;
  /** Parsed JSON body (POST/PATCH), `undefined` otherwise. Validate it: it is `unknown`. */
  body: unknown;
  /** The delay the server is about to wait, so a route can report it. */
  delayMs: number;
}

export interface Route {
  method: 'GET' | 'POST' | 'PATCH';
  /** Express-style pattern, e.g. `/api/orders/:id`. */
  path: string;
  /** Default response delay in ms: fixed, a random [min, max] range, or chosen from the query string. */
  latency: number | readonly [min: number, max: number] | ((query: URLSearchParams) => number);
  /** Return the JSON body (or a Promise of it). Throw HttpError for an error status. */
  handle: (request: RouteRequest) => unknown;
  /** Status code for a successful answer. Default 200. */
  status?: number;
}

/**
 * Request headers the client may send to shape the simulated network.
 * Real APIs are slow and flaky at random; the labs need it on demand.
 */
export const SIM_HEADERS = {
  /** Exact delay in ms for this request. */
  latency: 'x-sim-latency',
  /** 0…1: probability that this request fails with a 500. */
  failureRate: 'x-sim-failure-rate',
  /** Present = this exact request fails with a 500 (deterministic, for tests and demos). */
  fail: 'x-sim-fail',
} as const;

type HeaderReader = (name: string) => string | null | undefined;

export function resolveDelay(route: Route, header: HeaderReader, query: URLSearchParams = new URLSearchParams()): number {
  const requested = Number(header(SIM_HEADERS.latency));
  if (header(SIM_HEADERS.latency) != null && Number.isFinite(requested) && requested >= 0) {
    return Math.min(requested, 30_000);
  }
  if (typeof route.latency === 'number') return route.latency;
  if (typeof route.latency === 'function') return route.latency(query);
  const [min, max] = route.latency;
  return Math.round(min + Math.random() * (max - min));
}

export function shouldFail(header: HeaderReader): boolean {
  if (header(SIM_HEADERS.fail) != null) return true;
  const rate = Number(header(SIM_HEADERS.failureRate) ?? 0);
  return Number.isFinite(rate) && rate > 0 && Math.random() < rate;
}

/** Read a required, trimmed string field from an unknown JSON body. */
export function readString(body: unknown, field: string): string {
  const value = typeof body === 'object' && body !== null && field in body ? (body as Record<string, unknown>)[field] : undefined;
  return typeof value === 'string' ? value.trim() : '';
}

/** Match `/api/orders/:id` against `/api/orders/ORD-2041`. Returns the params, or null. */
export function matchPath(pattern: string, pathname: string): Record<string, string> | null {
  const a = pattern.split('/');
  const b = pathname.replace(/\/+$/, '').split('/');
  if (a.length !== b.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < a.length; i++) {
    const part = a[i]!;
    const value = b[i]!;
    if (part.startsWith(':')) params[part.slice(1)] = decodeURIComponent(value);
    else if (part !== value) return null;
  }
  return params;
}
