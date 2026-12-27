import { Link } from 'react-router';
import { formatCents, formatPrice } from '../formatPrice';
import {
  addToCart,
  clearCart,
  decreaseQuantity,
  removeFromCart,
  selectCartCount,
  selectCartLines,
  selectCartTotalCents,
} from '../store/cartSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';

export function CartPage() {
  const dispatch = useAppDispatch();
  const lines = useAppSelector(selectCartLines);
  const count = useAppSelector(selectCartCount);
  const totalCents = useAppSelector(selectCartTotalCents);

  if (lines.length === 0) {
    return (
      <>
        <h1>Cart</h1>
        <p>Your cart is empty. <Link to="/">Browse products</Link></p>
      </>
    );
  }

  return (
    <>
      <h1>Cart</h1>
      <ul className="card cart-lines">
        {lines.map(({ product, quantity, totalCents: lineCents }) => (
          <li key={product.id} className="cart-line">
            <img src={product.thumbnail} alt="" width={64} height={64} />
            <div className="cart-line-title">
              <strong>{product.title}</strong>
              <span className="muted small">{formatPrice(product.price)} each</span>
            </div>
            <div className="row">
              <button
                type="button"
                className="btn"
                aria-label={`Decrease quantity of ${product.title}`}
                onClick={() => dispatch(decreaseQuantity(product.id))}
              >
                −
              </button>
              <span className="count">{quantity}</span>
              <button
                type="button"
                className="btn"
                aria-label={`Increase quantity of ${product.title}`}
                disabled={quantity >= product.stock}
                onClick={() => dispatch(addToCart(product.id))}
              >
                +
              </button>
            </div>
            <strong className="cart-line-total">{formatCents(lineCents)}</strong>
            <button
              type="button"
              className="btn"
              aria-label={`Remove ${product.title}`}
              onClick={() => dispatch(removeFromCart(product.id))}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <div className="cart-summary">
        <button type="button" className="btn" onClick={() => dispatch(clearCart())}>Clear cart</button>
        <p>Total ({count} {count === 1 ? 'item' : 'items'}): <strong className="big-number">{formatCents(totalCents)}</strong></p>
      </div>
    </>
  );
}
