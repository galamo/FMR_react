import type { Order, OrderLine, OrderStatus } from '../types';
import { products } from './products';

function line(sku: string, quantity: number): OrderLine {
  const product = products.find((p) => p.sku === sku);
  if (!product) throw new Error(`Unknown SKU ${sku}`);
  return { sku, name: product.name, quantity, unitPrice: product.price };
}

function order(id: string, customer: string, status: OrderStatus, createdAt: string, lines: OrderLine[]): Order {
  const totalCents = lines.reduce((sum, l) => sum + l.unitPrice.amountCents * l.quantity, 0);
  return { id, customer, status, createdAt, lines, total: { amountCents: totalCents, currency: 'USD' } };
}

export const orders: readonly Order[] = [
  order('ORD-2041', 'Ada Lovelace', 'paid', '2026-11-02', [line('SKU-1001', 1), line('SKU-1003', 2)]),
  order('ORD-2042', 'Grace Hopper', 'shipped', '2026-11-03', [line('SKU-1005', 2)]),
  order('ORD-2043', 'Alan Turing', 'pending', '2026-11-05', [line('SKU-1009', 1), line('SKU-1008', 1)]),
  order('ORD-2044', 'Katherine Johnson', 'paid', '2026-11-08', [line('SKU-1011', 1)]),
  order('ORD-2045', 'Linus Torvalds', 'cancelled', '2026-11-09', [line('SKU-1004', 3)]),
  order('ORD-2046', 'Margaret Hamilton', 'shipped', '2026-11-12', [line('SKU-1007', 1), line('SKU-1006', 2)]),
  order('ORD-2047', 'Barbara Liskov', 'pending', '2026-11-15', [line('SKU-1012', 1)]),
  order('ORD-2048', 'Donald Knuth', 'paid', '2026-11-18', [line('SKU-1003', 5), line('SKU-1010', 1)]),
  order('ORD-2049', 'Edsger Dijkstra', 'shipped', '2026-11-21', [line('SKU-1001', 2)]),
  order('ORD-2050', 'Tim Berners-Lee', 'pending', '2026-11-25', [line('SKU-1005', 1), line('SKU-1009', 1)]),
];
