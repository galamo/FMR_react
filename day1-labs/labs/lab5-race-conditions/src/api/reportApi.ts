/**
 * Client for the "product reports" endpoint of the lab API (api/routes.ts):
 *
 *   GET /api/reports/products?category&minPrice&maxPrice&requestId
 *     → aggregated report (per-category counts, average price, stock, value, price buckets)
 *
 * The SERVER waits a random 2–5 s before answering, so a request you sent first can easily
 * come back last. Watch it in DevTools → Network, and in the `npm run api` terminal.
 */
import { getJson } from '@shared/api';
import type { ProductReport, ReportFilters } from '@shared/contracts/reports';

export {
  CATEGORIES,
  DEFAULT_FILTERS,
  describeFilters,
  sameFilters,
  type CategoryFilter,
  type CategoryRow,
  type PriceBucket,
  type ProductReport,
  type ReportFilters,
} from '@shared/contracts/reports';

// ---------------------------------------------------------------------------
// Request log: an external store, so the UI can show every request in flight.

export interface RequestLogEntry {
  id: number;
  filters: ReportFilters;
  /** Known once the server answers (it picks the delay), unless a demo forced it. */
  delayMs: number | null;
  startedAt: number;
  resolvedAt: number | null;
}

let nextId = 1;
let log: readonly RequestLogEntry[] = [];
const listeners = new Set<() => void>();
const forcedDelays: number[] = [];

function emit() {
  listeners.forEach((l) => l());
}

function update(id: number, patch: Partial<RequestLogEntry>) {
  log = log.map((e) => (e.id === id ? { ...e, ...patch } : e));
  emit();
}

export const requestLog = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: () => log,
  reset() {
    log = [];
    emit();
  },
};

/** Demo helper: ask the server to answer the next requests after exactly these delays (ms), in order. */
export function forceNextDelays(...delays: number[]): void {
  forcedDelays.push(...delays);
}

// ---------------------------------------------------------------------------
// The API call.

export async function fetchProductReport(filters: ReportFilters): Promise<ProductReport> {
  const id = nextId++;
  const forced = forcedDelays.shift();
  log = [...log, { id, filters: { ...filters }, delayMs: forced ?? null, startedAt: performance.now(), resolvedAt: null }];
  emit();

  const query = new URLSearchParams({
    category: filters.category,
    minPrice: String(filters.minPrice),
    maxPrice: String(filters.maxPrice),
    requestId: String(id),
  });
  try {
    const report = (await getJson(`/api/reports/products?${query}`, { latencyMs: forced })) as ProductReport;
    update(id, { resolvedAt: performance.now(), delayMs: report.delayMs });
    return report;
  } catch (error) {
    update(id, { resolvedAt: performance.now() });
    throw error;
  }
}
