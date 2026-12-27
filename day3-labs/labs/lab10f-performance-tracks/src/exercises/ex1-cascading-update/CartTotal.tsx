import { useLayoutEffect, useState } from 'react';
import { busyWait } from '@shared/ui/perf';

export interface CartItem {
  sku: string;
  price: number;
  quantity: number;
}

/** Slow on purpose. */
function Total({ total, shipping }: { total: number; shipping: number }) {
  busyWait(20);
  return (
    <p>
      Items: ${total}. Shipping: ${shipping}. To pay: ${total + shipping}
    </p>
  );
}

// TODO: record one click on "Add a cable". The Scheduler track shows two cascading updates.
// The total depends on the items, and the shipping depends on the total. Neither needs state.
export function CartTotal({ items }: { items: readonly CartItem[] }) {
  const [total, setTotal] = useState(0);
  const [shipping, setShipping] = useState(0);

  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- this is the bug to fix
    setTotal(items.reduce((sum, item) => sum + item.price * item.quantity, 0));
  }, [items]);

  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- this is the bug to fix
    setShipping(total >= 100 ? 0 : 15);
  }, [total]);

  return <Total total={total} shipping={shipping} />;
}
