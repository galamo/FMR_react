import { money } from '@shared/money';
import type { Coupon, ShippingOption } from '../types';

// In a real app these come from the server. They live in `api/` so components
// never know where the data comes from.

const COUPONS: Readonly<Record<string, number>> = { SAVE10: 0.1, VIP20: 0.2 };

export function findCoupon(code: string): Coupon | null {
  const normalized = code.trim().toUpperCase();
  const percentOff = COUPONS[normalized];
  return percentOff === undefined ? null : { code: normalized, percentOff };
}

export const SHIPPING_OPTIONS: readonly ShippingOption[] = [
  { id: 'standard', label: 'Standard (3–5 days)', cost: money(500) },
  { id: 'express', label: 'Express (next day)', cost: money(1500) },
  { id: 'pickup', label: 'Store pickup', cost: money(0) },
];
