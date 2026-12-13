// ShopOps domain model, shared by every lab.

export type Currency = 'USD' | 'EUR' | 'ILS';

/** Money is always stored as integer cents to avoid floating-point drift. */
export interface Money {
  amountCents: number;
  currency: Currency;
}

export type ProductCategory = 'audio' | 'cables' | 'storage' | 'accessories';

export interface Product {
  sku: string;
  name: string;
  category: ProductCategory;
  price: Money;
  stock: number;
  rating: number;
}

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'cancelled';

export interface OrderLine {
  sku: string;
  name: string;
  quantity: number;
  unitPrice: Money;
}

export interface Order {
  id: string;
  customer: string;
  status: OrderStatus;
  createdAt: string; // ISO date
  lines: OrderLine[];
  total: Money;
}

export type TaskStatus = 'todo' | 'doing' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: string;
  createdAt: string;
}

export type CustomerTier = 'standard' | 'gold' | 'platinum';

export interface Customer {
  id: string;
  name: string;
  email: string;
  tier: CustomerTier;
}

/**
 * The state of anything asynchronous. A discriminated union: `status` tells
 * TypeScript which other fields exist, so `data` can only be read on success.
 * Introduced in Lab 3, reused in Lab 4.
 */
export type AsyncState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: Error };
