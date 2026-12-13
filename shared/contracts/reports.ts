/**
 * Contract for GET /api/reports/products (Lab 5).
 * Shared by the Express server (api/domain/reports.ts) and the React client.
 */
import type { Product, ProductCategory } from '../types';

export type CategoryFilter = ProductCategory | 'all';

export interface ReportFilters {
  category: CategoryFilter;
  /** Dollars, inclusive. */
  minPrice: number;
  /** Dollars, inclusive. */
  maxPrice: number;
}

export const CATEGORIES: readonly ProductCategory[] = ['audio', 'cables', 'storage', 'accessories'];
export const DEFAULT_FILTERS: ReportFilters = { category: 'all', minPrice: 0, maxPrice: 500 };

export interface CategoryRow {
  category: ProductCategory;
  count: number;
  avgPriceCents: number;
  totalStock: number;
  inventoryValueCents: number;
}

export interface PriceBucket {
  label: string;
  count: number;
}

export interface ProductReport {
  /** Which request produced this report (1, 2, 3…), echoed back by the server. */
  requestId: number;
  /** The filters the SERVER used. Compare them with the filters on screen. */
  filters: ReportFilters;
  /** How long the server waited before answering. */
  delayMs: number;
  products: Product[];
  byCategory: CategoryRow[];
  priceBuckets: PriceBucket[];
  totals: { count: number; avgPriceCents: number; totalStock: number; inventoryValueCents: number };
}

export function sameFilters(a: ReportFilters, b: ReportFilters): boolean {
  return a.category === b.category && a.minPrice === b.minPrice && a.maxPrice === b.maxPrice;
}

export function describeFilters(f: ReportFilters): string {
  return `${f.category === 'all' ? 'all types' : f.category} · $${f.minPrice}–$${f.maxPrice}`;
}
