import { formatPrice } from '../formatPrice';
import { addToCart, selectQuantityInCart } from '../store/cartSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import type { Product } from '../store/productsSlice';

export function ProductCard({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  // Returns a number, so only the card whose quantity changed re-renders because of this hook.
  const quantity = useAppSelector((state) => selectQuantityInCart(state, product.id));
  const soldOut = quantity >= product.stock;

  return (
    <li className="card product-card">
      <img src={product.thumbnail} alt="" loading="lazy" width={300} height={300} />
      <span className="muted small">{product.category}</span>
      <h2>{product.title}</h2>
      <div className="product-meta">
        <strong>{formatPrice(product.price)}</strong>
        <span className="muted small">{product.rating.toFixed(1)} / 5</span>
      </div>
      <button
        type="button"
        className="btn btn-primary"
        disabled={soldOut}
        aria-label={`Add ${product.title} to cart`}
        onClick={() => dispatch(addToCart(product.id))}
      >
        {soldOut ? 'No more in stock' : 'Add to cart'}
      </button>
      <span className="muted small product-in-cart">{quantity > 0 && `${quantity} in cart`}</span>
    </li>
  );
}
