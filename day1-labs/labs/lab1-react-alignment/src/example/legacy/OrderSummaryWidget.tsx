/**
 * ⚠️ LEGACY — DELIBERATELY BROKEN. Do not copy this code.
 *
 * A real-looking "Order summary" widget that works on the happy path but breaks
 * the Rules of React. Every problem is tagged ❌ with a number that matches the
 * table in the Lab 1 README. Compare with ../refactored/features/orders.
 *
 * See the lint errors:  npm run lint:legacy
 */
import { useEffect, useState } from 'react';
import { formatMoney } from '@shared/money';
import type { OrderLine } from '@shared/types';

interface Props {
  items: OrderLine[];
  allowCoupons: boolean;
  onPlaceOrder: (orderId: string, totalCents: number) => void;
}

const COUPONS: Record<string, number> = { SAVE10: 0.1, VIP20: 0.2 };
const SHIPPING_COST = { standard: 500, express: 1500, pickup: 0 };
type Shipping = keyof typeof SHIPPING_COST;

export function OrderSummaryWidget({ items, allowCoupons, onPlaceOrder }: Props) {
  // ❌ 1. Impure render: a new id on every render. Two renders with the same
  //       props produce different output, and Strict Mode makes it obvious.
  const orderId = 'ORD-' + Date.now().toString().slice(-6) + '-' + Math.floor(Math.random() * 1000);

  const [shipping, setShipping] = useState<Shipping>('standard');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [message, setMessage] = useState('');
  const [, forceRender] = useState(0);

  // ❌ 2. Hook called conditionally. Works only while `allowCoupons` never
  //       changes; if it flips, React's hook order breaks and the widget crashes.
  const couponState = allowCoupons ? useState('') : null;
  const draftCoupon = couponState ? couponState[0] : '';
  const setDraftCoupon = couponState ? couponState[1] : () => {};

  // ❌ 3. Derived data copied into state and "synced" with an Effect.
  //       The first paint shows $0.00, then a second render fixes it.
  const [total, setTotal] = useState(0);
  useEffect(() => {
    const subtotal = items.reduce((sum, item) => sum + item.unitPrice.amountCents * item.quantity, 0);
    setTotal(subtotal + SHIPPING_COST[shipping]);
  }, [items, shipping, appliedCoupon]);

  function applyCoupon() {
    const percentOff = COUPONS[draftCoupon.trim().toUpperCase()];
    if (!percentOff) {
      setMessage('Unknown coupon');
      return;
    }
    // ❌ 4. Mutates props. The parent's data changes behind its back, and
    //       applying the same coupon twice discounts twice.
    items.forEach((item) => {
      item.unitPrice.amountCents = Math.round(item.unitPrice.amountCents * (1 - percentOff));
    });
    setAppliedCoupon(draftCoupon);
    setMessage(`Applied ${draftCoupon.toUpperCase()}`);
  }

  function changeQuantity(index: number, delta: number) {
    const item = items[index];
    if (!item) return;
    // ❌ 4b. More prop mutation, then a fake state update to force a re-render.
    item.quantity = Math.max(1, item.quantity + delta);
    forceRender((n) => n + 1);
  }

  return (
    <div className="card">
      {/* ❌ 5. A div styled as a heading: no document structure for screen readers. */}
      <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>Order {orderId}</div>

      <table>
        <tbody>
          {/* ❌ 6. Index as key on a list that could be reordered or filtered. */}
          {items.map((item, index) => (
            <tr key={index}>
              <td>{item.name}</td>
              <td>
                <span className="btn" onClick={() => changeQuantity(index, -1)}>−</span> {item.quantity}{' '}
                <span className="btn" onClick={() => changeQuantity(index, 1)}>+</span>
              </td>
              <td className="num">{formatMoney({ amountCents: item.unitPrice.amountCents * item.quantity, currency: 'USD' })}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {allowCoupons && (
        <div className="row" style={{ marginTop: '0.75rem' }}>
          {/* ❌ 7. No label; placeholder is not a label. */}
          <input placeholder="Coupon code" value={draftCoupon} onChange={(e) => setDraftCoupon(e.target.value)} />
          {/* ❌ 8. Clickable span: not focusable, no keyboard, no button role. */}
          <span className="btn" onClick={applyCoupon}>Apply</span>
          <span className="muted small">{message}</span>
        </div>
      )}

      <div className="row" style={{ marginTop: '0.75rem' }}>
        {/* ❌ 7. No label here either. */}
        <select value={shipping} onChange={(e) => setShipping(e.target.value as Shipping)}>
          <option value="standard">Standard ($5)</option>
          <option value="express">Express ($15)</option>
          <option value="pickup">Pickup (free)</option>
        </select>
      </div>

      <p style={{ fontSize: '1.2rem', marginTop: '0.75rem' }}>
        Total: <strong>{formatMoney({ amountCents: total, currency: 'USD' })}</strong>
      </p>

      {/* ❌ 8. Another clickable div pretending to be a button. */}
      <div className="btn btn-primary" onClick={() => onPlaceOrder(orderId, total)}>
        Place order
      </div>
    </div>
  );
}
