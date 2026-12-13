import type { Money, OrderLine } from '@shared/types';

export type ShippingMethod = 'standard' | 'express' | 'pickup';

export interface ShippingOption {
  id: ShippingMethod;
  label: string;
  cost: Money;
}

export interface Coupon {
  code: string;
  percentOff: number; // 0.1 = 10%
}

/** Everything the UI shows about money. Always derived, never stored. */
export interface OrderPricing {
  subtotal: Money;
  discount: Money;
  shipping: Money;
  total: Money;
}

export type { OrderLine };

export interface PlacedOrder {
  id: string;
  lines: readonly OrderLine[];
  coupon: Coupon | null;
  shipping: ShippingMethod;
  pricing: OrderPricing;
}
