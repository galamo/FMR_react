import { createContext, useContext, useState, type ReactNode } from 'react';

interface Cart {
  items: readonly string[];
  add: (item: string) => void;
}

const CartContext = createContext<Cart | null>(null);

export function useCart(): Cart {
  const cart = useContext(CartContext);
  if (!cart) throw new Error('useCart needs a CartProvider');
  return cart;
}

// TODO: the Profiler says "Context changed" for every cart reader, on every tick of the clock.
// Find out why, and make the value change only when the cart changes.
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<readonly string[]>([]);
  const [ticks, setTicks] = useState(0);

  const add = (item: string) => setItems((list) => [...list, item]);

  return (
    <CartContext value={{ items, add }}>
      <button type="button" className="btn" onClick={() => setTicks(ticks + 1)}>
        Clock tick {ticks}
      </button>
      {children}
    </CartContext>
  );
}
