/**
 * The lab API's mutable, in-memory database (Day 2 writes).
 *
 * Seeded from shared/data. Two tenants:
 *   acme   → the shared orders and products
 *   globex → its own orders (GLX-…) and products, and NO audio products (an empty category)
 *
 * `resetDb()` reseeds it: POST /api/__reset in the browser, automatically after each test.
 * Restarting `npm run api` also resets it.
 */
import { customers } from '../shared/data/customers';
import { orders } from '../shared/data/orders';
import { products } from '../shared/data/products';
import type { OrderNote, TenantId } from '../shared/contracts/day2';
import type { Customer, Order, Product } from '../shared/types';

export interface Db {
  orders: Record<TenantId, Order[]>;
  products: Record<TenantId, Product[]>;
  customers: Customer[];
  notes: OrderNote[];
  nextNoteId: number;
}

const GLOBEX_CUSTOMERS = ['Hank Scorpio', 'Frank Grimes', 'Mindy Simmons', 'Homer Jay', 'Lenny Leonard', 'Carl Carlson'];

function seed(): Db {
  const acmeOrders = structuredClone(orders) as Order[];
  const globexOrders: Order[] = acmeOrders.slice(0, 6).map((o, i) => ({
    ...structuredClone(o),
    id: `GLX-${3001 + i}`,
    customer: GLOBEX_CUSTOMERS[i] ?? 'Globex customer',
    status: (['pending', 'pending', 'paid', 'shipped', 'paid', 'cancelled'] as const)[i] ?? 'pending',
  }));

  const acmeProducts = structuredClone(products) as Product[];
  const globexProducts: Product[] = acmeProducts
    .filter((p) => p.category !== 'audio')
    .map((p, i) => ({ ...p, sku: p.sku.replace('SKU', 'GLX'), stock: (p.stock * 3 + i * 7) % 50 }));

  return {
    orders: { acme: acmeOrders, globex: globexOrders },
    products: { acme: acmeProducts, globex: globexProducts },
    customers: structuredClone(customers) as Customer[],
    notes: [
      { id: 'N-1', orderId: 'ORD-2041', text: 'Customer asked for gift wrapping.', createdAt: '2026-11-02T10:15:00.000Z' },
      { id: 'N-2', orderId: 'ORD-2041', text: 'Wrapped and labelled.', createdAt: '2026-11-02T14:40:00.000Z' },
    ],
    nextNoteId: 3,
  };
}

export let db: Db = seed();

export function resetDb(): void {
  db = seed();
}
