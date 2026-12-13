import type { Customer, Product, ProductCategory } from '@shared/types';

// Provided for you: runtime guards with no `any` and no `as`.

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const CATEGORIES: readonly ProductCategory[] = ['audio', 'cables', 'storage', 'accessories'];

export function isProduct(value: unknown): value is Product {
  return (
    isRecord(value) &&
    typeof value.sku === 'string' &&
    typeof value.name === 'string' &&
    CATEGORIES.some((c) => c === value.category) &&
    isRecord(value.price) &&
    typeof value.price.amountCents === 'number' &&
    typeof value.stock === 'number' &&
    typeof value.rating === 'number'
  );
}

export function isProductList(value: unknown): value is Product[] {
  return Array.isArray(value) && value.every(isProduct);
}

export function isCustomer(value: unknown): value is Customer {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.email === 'string' &&
    typeof value.tier === 'string'
  );
}

export function isCustomerList(value: unknown): value is Customer[] {
  return Array.isArray(value) && value.every(isCustomer);
}
