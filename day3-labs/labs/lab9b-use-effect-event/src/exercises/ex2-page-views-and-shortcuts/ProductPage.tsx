import { useEffect, useEffectEvent, useState } from 'react';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { useShortcut } from './useShortcut';

export interface PageView {
  sku: string;
  cartCount: number;
}

export function ProductPage({ sku, logView }: { sku: string; logView: (view: PageView) => void }) {
  const [cartCount, setCartCount] = useState(0);

  // TODO 2: this uses an Effect Event to hide a real dependency.
  // We want one log per product, with the cart count at that moment.
  const onView = useEffectEvent(() => logView({ sku, cartCount }));
  useEffect(() => {
    onView();
  }, []);

  // TODO 3: an Effect Event is not an event handler. Run `npm run lint:lab9b`.
  const addToCart = useEffectEvent(() => setCartCount(cartCount + 1));
  useShortcut('a', () => setCartCount(cartCount + 1));

  return (
    <Card title={sku}>
      <p>
        In cart: <strong data-testid="cart">{cartCount}</strong>
      </p>
      <Button variant="primary" onClick={addToCart}>
        Add to cart (press A)
      </Button>
    </Card>
  );
}
