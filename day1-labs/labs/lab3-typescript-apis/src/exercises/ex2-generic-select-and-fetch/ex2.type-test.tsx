/**
 * Compile-time tests for Select<T> and useFetchJson<T>. Never executed.
 * Do not edit. Change Select.tsx and useFetchJson.ts until this type-checks.
 */
import { customers } from '@shared/data/customers';
import { products } from '@shared/data/products';
import type { Customer, Product } from '@shared/types';
import { isProductList } from './guards';
import { Select } from './Select';
import { useFetchJson } from './useFetchJson';

declare const someCustomer: Customer;
const noop = () => {};

// ✅ valid: T is inferred as Product
export const ok = (
  <Select
    label="Product"
    items={products}
    value={null}
    getKey={(p) => p.sku}
    getLabel={(p) => `${p.name} (${p.stock})`}
    onChange={(p) => {
      const sku: string = p.sku; // p is a Product
      return sku;
    }}
  />
);

// ✅ valid: works with any T
export const ok2 = (
  <Select label="Customer" items={customers} value={someCustomer} getKey={(c) => c.id} getLabel={(c) => c.name} onChange={noop} />
);

// @ts-expect-error getLabel must return a string, not Money
export const e1 = <Select label="P" items={products} value={null} getKey={(p) => p.sku} getLabel={(p) => p.price} onChange={noop} />;

// @ts-expect-error value must be the same type as the items
export const e2 = <Select label="P" items={products} value={someCustomer} getKey={(p) => p.sku} getLabel={(p) => p.name} onChange={noop} />;

// @ts-expect-error onChange receives a Product, which has no `email`
export const e3 = <Select label="P" items={products} value={null} getKey={(p) => p.sku} getLabel={(p) => p.name} onChange={(p) => p.email} />;

// @ts-expect-error getKey must return a string
export const e4 = <Select label="P" items={products} value={null} getKey={(p) => p.stock} getLabel={(p) => p.name} onChange={noop} />;

export function FetchTypeTests() {
  const state = useFetchJson('/api/products', isProductList);
  if (state.status === 'success') {
    const first: Product | undefined = state.data[0]; // data is Product[]
    void first;
  }
  // @ts-expect-error data only exists when status is 'success'
  void state.data;

  // @ts-expect-error the guard is required
  useFetchJson('/api/products');

  // (explicit `: boolean`, because TS 5.5+ would infer `x is any[]` from Array.isArray)
  // @ts-expect-error the guard must be a type guard (x is T), not a plain boolean function
  useFetchJson('/api/products', (x: unknown): boolean => Array.isArray(x));

  return null;
}
