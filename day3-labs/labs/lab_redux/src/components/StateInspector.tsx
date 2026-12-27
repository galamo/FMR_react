import { useAppSelector } from '../store/hooks';

/** Teaching aid: shows both slices live. In a real project, use the Redux DevTools extension. */
export function StateInspector() {
  const products = useAppSelector((state) => state.products);
  const cart = useAppSelector((state) => state.cart);

  // Thirty full products would hide the interesting part.
  const shortProducts = { ...products, items: `[ ${products.items.length} products ]` };

  return (
    <details className="card inspector" open>
      <summary>Store state, live</summary>
      <div className="inspector-slices">
        <section aria-label="products slice">
          <h2><code>state.products</code></h2>
          <pre>{JSON.stringify(shortProducts, null, 2)}</pre>
        </section>
        <section aria-label="cart slice">
          <h2><code>state.cart</code></h2>
          <pre>{JSON.stringify(cart, null, 2)}</pre>
        </section>
      </div>
    </details>
  );
}
