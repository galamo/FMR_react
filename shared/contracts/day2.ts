/**
 * Contracts for the Day 2 endpoints (Day 2 labs 5–8). Shared by the Express server and the client.
 *
 *   GET   /api/t/:tenantId/orders?status=       → Order[]
 *   PATCH /api/t/:tenantId/orders/:id           { status }            → Order
 *   GET   /api/t/:tenantId/products?category=   → Product[]
 *   PATCH /api/t/:tenantId/products/:sku        { name, priceCents }  → Product   (422 + fieldErrors)
 *   POST  /api/t/:tenantId/products/:sku/restock { quantity }         → Product   (422 + fieldErrors)
 *   PATCH /api/customers/:id                    { name, email, tier } → Customer  (422 + fieldErrors)
 *   GET   /api/orders/:id/notes                 → OrderNote[]
 *   POST  /api/orders/:id/notes                 { text }              → OrderNote (422 + fieldErrors)
 *   POST  /api/__reset                          reseed the in-memory database
 */
import type { CustomerTier, OrderStatus, ProductCategory } from '../types';

export type TenantId = 'acme' | 'globex';
export const TENANTS: readonly TenantId[] = ['acme', 'globex'];
export const TENANT_NAMES: Record<TenantId, string> = { acme: 'Acme Corp', globex: 'Globex' };

export function isTenantId(value: unknown): value is TenantId {
  return value === 'acme' || value === 'globex';
}

export const ORDER_STATUSES: readonly OrderStatus[] = ['pending', 'paid', 'shipped', 'cancelled'];
export const PRODUCT_CATEGORIES: readonly ProductCategory[] = ['audio', 'cables', 'storage', 'accessories'];
export const CUSTOMER_TIERS: readonly CustomerTier[] = ['standard', 'gold', 'platinum'];

/** Below this stock a product counts as "low stock". */
export const LOW_STOCK_THRESHOLD = 10;

export interface OrderNote {
  id: string;
  orderId: string;
  text: string;
  createdAt: string; // ISO date-time
}

export interface ProductPatch {
  name: string;
  priceCents: number;
}

export interface CustomerPatch {
  name: string;
  email: string;
  tier: CustomerTier;
}

export type FieldErrors = Record<string, string>;
