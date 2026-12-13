import { PRODUCT_NAMES } from '../data';

/** The fast page: local data, rendered on the first paint of the route. */
export function Products() {
  return (
    <section className="card stack" aria-label="Products">
      <h2>Products</h2>
      <ul className="grid-2" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}>
        {PRODUCT_NAMES.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </section>
  );
}
