import type { OrderLine } from '@shared/types';

/** A fresh, mutable copy every call, so the legacy demo can show what mutation does. */
export function createSampleLines(): OrderLine[] {
  return [
    { sku: 'SKU-1001', name: 'Studio Headphones', quantity: 1, unitPrice: { amountCents: 14900, currency: 'USD' } },
    { sku: 'SKU-1003', name: 'USB-C Cable 2m', quantity: 2, unitPrice: { amountCents: 1500, currency: 'USD' } },
    { sku: 'SKU-1007', name: 'Laptop Stand', quantity: 1, unitPrice: { amountCents: 4500, currency: 'USD' } },
  ];
}

export { deepFreeze } from '@shared/deepFreeze';
