import type { Customer } from '@shared/types';
import type { Invoice } from './types';

export const sampleCustomer: Customer = { id: 'C-2', name: 'Grace Hopper', email: 'grace@example.com', tier: 'gold' };

export function createSampleInvoice(): Invoice {
  return {
    id: 'inv-77',
    number: 'INV-2026-0077',
    issuedAt: '2026-12-01',
    customerId: 'C-2',
    currency: 'USD',
    taxRate: 0.17,
    lines: [
      { id: 'l1', description: 'USB-C Cable 2m', quantity: 3, unitPriceCents: 1000 },
      { id: 'l2', description: 'Studio Headphones', quantity: 2, unitPriceCents: 4000 },
      { id: 'l3', description: 'Setup fee', quantity: 1, unitPriceCents: 2500 },
    ],
  };
}
// Subtotal 13 500 cents + 17% tax = 15 795 cents = $157.95
