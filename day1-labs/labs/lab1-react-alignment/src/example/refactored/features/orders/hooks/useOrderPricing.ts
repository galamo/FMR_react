import { useMemo } from 'react';
import { money, multiplyMoney } from '@shared/money';
import { SHIPPING_OPTIONS } from '../api/catalog';
import type { Coupon, OrderLine, OrderPricing, ShippingMethod } from '../types';

/**
 * Pure calculation: same input → same output, no side effects, no mutation.
 * Easy to unit test and safe to call during render.
 */
export function calculateOrderPricing(
  lines: readonly OrderLine[],
  coupon: Coupon | null,
  shippingMethod: ShippingMethod,
): OrderPricing {
  const subtotalCents = lines.reduce((sum, line) => sum + line.unitPrice.amountCents * line.quantity, 0);
  const subtotal = money(subtotalCents);
  const discount = coupon ? multiplyMoney(subtotal, coupon.percentOff) : money(0);
  const shipping = SHIPPING_OPTIONS.find((o) => o.id === shippingMethod)?.cost ?? money(0);
  const total = money(subtotal.amountCents - discount.amountCents + shipping.amountCents);
  return { subtotal, discount, shipping, total };
}

/**
 * The pricing is *derived* from state during render: there is no `total` state
 * and no Effect to keep it in sync. `useMemo` is optional here (the calculation
 * is cheap); it is a Hook only so the component reads clearly and the logic can
 * grow (for example, a server-side tax lookup later).
 */
export function useOrderPricing(
  lines: readonly OrderLine[],
  coupon: Coupon | null,
  shippingMethod: ShippingMethod,
): OrderPricing {
  return useMemo(() => calculateOrderPricing(lines, coupon, shippingMethod), [lines, coupon, shippingMethod]);
}
