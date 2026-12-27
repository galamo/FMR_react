import { NavLink } from 'react-router';
import { selectCartCount } from '../store/cartSlice';
import { useAppSelector } from '../store/hooks';

export function Header() {
  // No props: the header reads the count straight from the store.
  const count = useAppSelector(selectCartCount);

  return (
    <header className="shop-header">
      <div className="shop-header-inner">
        <strong className="shop-brand">Redux Shop</strong>
        <nav aria-label="Main" className="shop-nav">
          <NavLink to="/" end>Products</NavLink>
          <NavLink to="/cart" aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}>
            Cart <span className="cart-count">{count}</span>
          </NavLink>
          {/* A static page from public/, outside React Router. */}
          <a href="/redux-flow/index.html" target="_blank" rel="noreferrer">How Redux works</a>
        </nav>
      </div>
    </header>
  );
}
