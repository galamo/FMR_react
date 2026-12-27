import { useLayoutEffect, useState, type ProfilerOnRenderCallback } from 'react';
import { Card } from '@shared/ui/Card';

const PRICE = 40;

function OrderSummary({ quantity }: { quantity: number }) {
  // TODO 2: this makes React render twice for each change. The total can be calculated while rendering.
  const [total, setTotal] = useState(0);
  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- this is the bug to fix
    setTotal(quantity * PRICE);
  }, [quantity]);
  return <p>Total: ${total}</p>;
}

function PaymentForm() {
  const [name, setName] = useState('');
  return (
    <label className="row">
      Name on card
      <input value={name} onChange={(event) => setName(event.target.value)} />
    </label>
  );
}

// TODO 1: measure two parts separately, with the ids "OrderSummary" and "PaymentForm".
export function Checkout({ onRender: _onRender }: { onRender: ProfilerOnRenderCallback }) {
  const [quantity, setQuantity] = useState(1);
  return (
    <Card title="Checkout">
      <button type="button" className="btn" onClick={() => setQuantity(quantity + 1)}>
        One more
      </button>
      <OrderSummary quantity={quantity} />
      <PaymentForm />
    </Card>
  );
}
