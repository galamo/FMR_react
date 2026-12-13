/** Product reports for Lab 5: the 12 shared products × 4 variants = 48 products. */
import { products as baseProducts } from '../../shared/data/products';
import { CATEGORIES, type CategoryFilter, type ProductReport, type ReportFilters } from '../../shared/contracts/reports';
import type { Product } from '../../shared/types';
import { HttpError } from '../http';

const VARIANTS = [
  { suffix: '', factor: 1, stock: 1 },
  { suffix: ' Lite', factor: 0.6, stock: 1.8 },
  { suffix: ' Pro', factor: 1.7, stock: 0.5 },
  { suffix: ' Max', factor: 2.4, stock: 0.3 },
] as const;

export const reportProducts: readonly Product[] = baseProducts.flatMap((p, i) =>
  VARIANTS.map((v, k) => ({
    ...p,
    sku: `${p.sku}-${k}`,
    name: p.name + v.suffix,
    price: { ...p.price, amountCents: Math.round((p.price.amountCents * v.factor) / 100) * 100 - 1 },
    stock: Math.round(p.stock * v.stock + ((i + k) % 5)),
  })),
);

const BUCKETS = [
  { label: '< $25', max: 25 },
  { label: '$25–50', max: 50 },
  { label: '$50–100', max: 100 },
  { label: '$100–200', max: 200 },
  { label: '$200+', max: Infinity },
];

/** Parse and validate the query string: a server never trusts its input. */
export function parseReportFilters(query: URLSearchParams): ReportFilters {
  const category = query.get('category') ?? 'all';
  if (category !== 'all' && !(CATEGORIES as readonly string[]).includes(category)) {
    throw new HttpError(400, `Unknown category "${category}"`);
  }
  const minPrice = Number(query.get('minPrice') ?? 0);
  const maxPrice = Number(query.get('maxPrice') ?? 500);
  if (!Number.isFinite(minPrice) || !Number.isFinite(maxPrice)) throw new HttpError(400, 'minPrice and maxPrice must be numbers');
  return { category: category as CategoryFilter, minPrice, maxPrice };
}

export function buildReport(filters: ReportFilters, requestId: number, delayMs: number): ProductReport {
  const list = reportProducts.filter((p) => {
    const dollars = p.price.amountCents / 100;
    return (filters.category === 'all' || p.category === filters.category) && dollars >= filters.minPrice && dollars <= filters.maxPrice;
  });

  const byCategory = CATEGORIES.map((category) => {
    const items = list.filter((p) => p.category === category);
    const sum = items.reduce((s, p) => s + p.price.amountCents, 0);
    return {
      category,
      count: items.length,
      avgPriceCents: items.length ? Math.round(sum / items.length) : 0,
      totalStock: items.reduce((s, p) => s + p.stock, 0),
      inventoryValueCents: items.reduce((s, p) => s + p.price.amountCents * p.stock, 0),
    };
  }).filter((row) => row.count > 0);

  let lower = 0;
  const priceBuckets = BUCKETS.map((b) => {
    const count = list.filter((p) => p.price.amountCents / 100 >= lower && p.price.amountCents / 100 < b.max).length;
    lower = b.max;
    return { label: b.label, count };
  });

  const sum = list.reduce((s, p) => s + p.price.amountCents, 0);
  return {
    requestId,
    filters: { ...filters },
    delayMs,
    products: list,
    byCategory,
    priceBuckets,
    totals: {
      count: list.length,
      avgPriceCents: list.length ? Math.round(sum / list.length) : 0,
      totalStock: list.reduce((s, p) => s + p.stock, 0),
      inventoryValueCents: list.reduce((s, p) => s + p.price.amountCents * p.stock, 0),
    },
  };
}
