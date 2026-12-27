import { memo } from 'react';
import { busyWait } from '@shared/ui/perf';
import { useCart } from './CartProvider';

/** Both parts are memo and have no props. Only the context can make them render. */
export const CartBadge = memo(function CartBadge() {
  const { items } = useCart();
  busyWait(40);
  return <p>{items.length} in cart</p>;
});

export const AddButton = memo(function AddButton() {
  const { add } = useCart();
  return (
    <button type="button" className="btn btn-primary" onClick={() => add('Headphones')}>
      Add headphones
    </button>
  );
});
