/** Day 2 endpoints (Day 2 labs 5–8): tenant-scoped reads, writes with validation, order notes. */
import {
  CUSTOMER_TIERS,
  isTenantId,
  ORDER_STATUSES,
  PRODUCT_CATEGORIES,
  type FieldErrors,
  type OrderNote,
  type TenantId,
} from '../../shared/contracts/day2';
import type { Customer, CustomerTier, Order, OrderStatus, Product, ProductCategory } from '../../shared/types';
import { db } from '../db';
import { HttpError } from '../http';

type Body = Record<string, unknown>;

function asBody(body: unknown): Body {
  return typeof body === 'object' && body !== null ? (body as Body) : {};
}

function invalid(fieldErrors: FieldErrors): never {
  throw new HttpError(422, 'Please fix the highlighted fields.', fieldErrors);
}

export function parseTenant(value: string | undefined): TenantId {
  if (!isTenantId(value)) throw new HttpError(404, `Unknown tenant "${value}"`);
  return value;
}

// ---- Orders ----------------------------------------------------------------------------

export function listOrders(tenant: TenantId, status: string | null): Order[] {
  if (status != null && status !== '' && !(ORDER_STATUSES as readonly string[]).includes(status)) {
    throw new HttpError(400, `Unknown status "${status}"`);
  }
  const all = db.orders[tenant];
  return status ? all.filter((o) => o.status === status) : all;
}

export function updateOrderStatus(tenant: TenantId, id: string, body: unknown): Order {
  const order = db.orders[tenant].find((o) => o.id === id);
  if (!order) throw new HttpError(404, `Order ${id} not found`);
  const status = asBody(body).status;
  if (typeof status !== 'string' || !(ORDER_STATUSES as readonly string[]).includes(status)) {
    invalid({ status: `Status must be one of ${ORDER_STATUSES.join(', ')}` });
  }
  order.status = status as OrderStatus;
  return order;
}

// ---- Products --------------------------------------------------------------------------

export function listProducts(tenant: TenantId, category: string | null): Product[] {
  if (category != null && category !== '' && !(PRODUCT_CATEGORIES as readonly string[]).includes(category)) {
    throw new HttpError(400, `Unknown category "${category}"`);
  }
  const all = db.products[tenant];
  return category ? all.filter((p) => p.category === (category as ProductCategory)) : all;
}

function findProduct(tenant: TenantId, sku: string): Product {
  const product = db.products[tenant].find((p) => p.sku === sku);
  if (!product) throw new HttpError(404, `Product ${sku} not found`);
  return product;
}

export function updateProduct(tenant: TenantId, sku: string, body: unknown): Product {
  const product = findProduct(tenant, sku);
  const { name, priceCents } = asBody(body);
  const errors: FieldErrors = {};
  if (typeof name !== 'string' || name.trim() === '') errors.name = 'Name is required';
  else if (name.trim().length > 60) errors.name = 'Name must be 60 characters or fewer';
  if (typeof priceCents !== 'number' || !Number.isInteger(priceCents) || priceCents <= 0) errors.price = 'Price must be greater than 0';
  if (Object.keys(errors).length > 0) invalid(errors);
  product.name = (name as string).trim();
  product.price = { ...product.price, amountCents: priceCents as number };
  return product;
}

export function restockProduct(tenant: TenantId, sku: string, body: unknown): Product {
  const product = findProduct(tenant, sku);
  const { quantity } = asBody(body);
  if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1 || quantity > 1000) {
    invalid({ quantity: 'Quantity must be a whole number from 1 to 1000' });
  }
  product.stock += quantity as number;
  return product;
}

// ---- Customers -------------------------------------------------------------------------

export function getCustomer(id: string): Customer {
  const found = db.customers.find((c) => c.id === id);
  if (!found) throw new HttpError(404, `Customer ${id} not found`);
  return found;
}

export function updateCustomer(id: string, body: unknown): Customer {
  const customer = getCustomer(id);
  const { name, email, tier } = asBody(body);
  const errors: FieldErrors = {};
  if (typeof name !== 'string' || name.trim() === '') errors.name = 'Name is required';
  if (typeof email !== 'string' || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) errors.email = 'Enter a valid email address';
  if (typeof tier !== 'string' || !(CUSTOMER_TIERS as readonly string[]).includes(tier)) errors.tier = 'Choose a tier';
  if (Object.keys(errors).length > 0) invalid(errors);
  customer.name = (name as string).trim();
  customer.email = (email as string).trim();
  customer.tier = tier as CustomerTier;
  return customer;
}

// ---- Order notes -----------------------------------------------------------------------

export function listNotes(orderId: string): OrderNote[] {
  return db.notes.filter((n) => n.orderId === orderId);
}

export function addNote(orderId: string, body: unknown): OrderNote {
  const { text } = asBody(body);
  if (typeof text !== 'string' || text.trim() === '') invalid({ text: 'Write a note first' });
  if ((text as string).trim().length > 200) invalid({ text: 'Notes are limited to 200 characters' });
  const note: OrderNote = { id: `N-${db.nextNoteId++}`, orderId, text: (text as string).trim(), createdAt: new Date().toISOString() };
  db.notes.push(note);
  return note;
}
