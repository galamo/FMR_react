import { useState, type ReactNode } from 'react';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { useOrderPricing } from '../hooks/useOrderPricing';
import type { Coupon, OrderLine, PlacedOrder, ShippingMethod } from '../types';
import { CouponField } from './CouponField';
import { LineItemList } from './LineItemList';
import { ShippingPicker } from './ShippingPicker';
import { TotalPanel } from './TotalPanel';

interface OrderSummaryProps {
  /** Read-only input. The component never mutates it (the demo freezes it to prove that). */
  initialLines: readonly OrderLine[];
  allowCoupons?: boolean;
  onPlaceOrder: (order: PlacedOrder) => void;
  /** Composition slot: the host app can put anything above the items. */
  children?: ReactNode;
}

/**
 * The owner of the order's state. Data flows down as props; children report
 * user intent up through callbacks; everything else is derived during render.
 *
 *   OrderSummary (state: quantities, coupon, shipping)
 *   ├── LineItemList   ← lines        → onQuantityChange
 *   ├── CouponField    ← applied      → onApply / onRemove   (owns its own draft text)
 *   ├── ShippingPicker ← value        → onChange
 *   └── TotalPanel     ← pricing (derived), action slot
 */
export function OrderSummary({ initialLines, allowCoupons = true, onPlaceOrder, children }: OrderSummaryProps) {
  const [quantities, setQuantities] = useState<Readonly<Record<string, number>>>({});
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [shipping, setShipping] = useState<ShippingMethod>('standard');

  // Derived: new objects, the props are untouched.
  const lines = initialLines.map((line) => ({ ...line, quantity: quantities[line.sku] ?? line.quantity }));
  const pricing = useOrderPricing(lines, coupon, shipping);

  function handlePlaceOrder() {
    // Impure work (random id) is fine in an event handler, never in render.
    onPlaceOrder({ id: `ORD-${crypto.randomUUID().slice(0, 8)}`, lines, coupon, shipping, pricing });
  }

  return (
    <Card title="Order summary">
      <div className="stack">
        {children}
        <LineItemList
          lines={lines}
          onQuantityChange={(sku, quantity) => setQuantities((prev) => ({ ...prev, [sku]: quantity }))}
        />
        {allowCoupons && <CouponField applied={coupon} onApply={setCoupon} onRemove={() => setCoupon(null)} />}
        <ShippingPicker value={shipping} onChange={setShipping} />
        <TotalPanel
          pricing={pricing}
          action={
            <Button variant="primary" onClick={handlePlaceOrder}>
              Place order
            </Button>
          }
        />
      </div>
    </Card>
  );
}
