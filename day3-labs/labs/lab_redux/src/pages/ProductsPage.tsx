import { useEffect } from 'react';
import { ProductCard } from '../components/ProductCard';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchProducts, selectProducts, selectProductsError, selectProductsStatus } from '../store/productsSlice';

export function ProductsPage() {
  const dispatch = useAppDispatch();
  const products = useAppSelector(selectProducts);
  const status = useAppSelector(selectProductsStatus);
  const error = useAppSelector(selectProductsError);

  useEffect(() => {
    // We dispatch a thunk (a function). Its `condition` ignores repeated calls.
    void dispatch(fetchProducts());
  }, [dispatch]);

  return (
    <>
      <h1>Products</h1>

      {(status === 'idle' || status === 'loading') && (
        <>
          <p role="status" className="sr-only">Loading products…</p>
          <ul className="product-grid" aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => <li key={i} className="skeleton product-skeleton" />)}
          </ul>
        </>
      )}

      {status === 'failed' && (
        <div role="alert" className="callout callout-danger">
          <p>Could not load the products: {error}</p>
          <button type="button" className="btn" onClick={() => void dispatch(fetchProducts())}>Try again</button>
        </div>
      )}

      {status === 'succeeded' && (
        <ul className="product-grid">
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </ul>
      )}
    </>
  );
}
