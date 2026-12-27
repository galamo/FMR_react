import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { addToCart, decreaseQuantity, removeFromCart, selectCartCount, selectCartTotalCents } from './store/cartSlice';
import { fetchProducts, PRODUCTS_URL, type Product } from './store/productsSlice';
import { createStore } from './store/store';

const products: Product[] = [
  { id: 1, title: 'Mascara', category: 'beauty', price: 9.99, rating: 4.5, stock: 2, thumbnail: 'mascara.webp' },
  { id: 2, title: 'Lamp', category: 'home', price: 20.1, rating: 4, stock: 10, thumbnail: 'lamp.webp' },
];

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(async () => Response.json({ products }));
  vi.spyOn(globalThis, 'fetch').mockImplementation(fetchMock);
});

function renderShop() {
  render(
    <Provider store={createStore()}>
      <MemoryRouter><App /></MemoryRouter>
    </Provider>,
    { reactStrictMode: true },
  );
  return userEvent.setup();
}

describe('products slice', () => {
  it('goes idle → loading → succeeded and requests the products once', async () => {
    const store = createStore();
    expect(store.getState().products.status).toBe('idle');

    const first = store.dispatch(fetchProducts());
    const second = store.dispatch(fetchProducts());
    expect(store.getState().products.status).toBe('loading');
    await Promise.all([first, second]);

    expect(store.getState().products).toEqual({ items: products, status: 'succeeded', error: null });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(PRODUCTS_URL);
  });

  it('stores the error when the server responds with 500', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));
    const store = createStore();
    await store.dispatch(fetchProducts());
    expect(store.getState().products).toMatchObject({ status: 'failed', error: 'Request failed with status 500' });
  });
});

describe('cart slice', () => {
  it('adds, decreases and removes without changing the previous state', async () => {
    const store = createStore();
    await store.dispatch(fetchProducts());
    const before = store.getState().cart;

    store.dispatch(addToCart(1));
    store.dispatch(addToCart(1));
    store.dispatch(addToCart(2));
    expect(before.items).toEqual([]);
    expect(selectCartCount(store.getState())).toBe(3);
    expect(selectCartTotalCents(store.getState())).toBe(999 * 2 + 2010);

    store.dispatch(decreaseQuantity(2)); // the last one leaves the cart
    expect(store.getState().cart.items).toEqual([{ productId: 1, quantity: 2 }]);
    store.dispatch(removeFromCart(1));
    expect(store.getState().cart.items).toEqual([]);
  });
});

describe('shop', () => {
  it('updates the header and the cart page from the product page', async () => {
    const user = renderShop();
    const add = await screen.findByRole('button', { name: 'Add Mascara to cart' });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await user.click(add);
    await user.click(add);
    expect(add).toBeDisabled(); // stock is 2
    await user.click(screen.getByRole('link', { name: 'Cart, 2 items' }));

    const line = within(screen.getByText('Mascara').closest('li')!);
    expect(line.getByText('$19.98')).toBeVisible();
    await user.click(line.getByRole('button', { name: 'Decrease quantity of Mascara' }));
    expect(screen.getByRole('link', { name: 'Cart, 1 item' })).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Clear cart' }));
    expect(screen.getByText(/Your cart is empty/)).toBeVisible();
  });

  it('shows the error and recovers with Try again', async () => {
    fetchMock.mockRejectedValueOnce(new Error('Network down'));
    const user = renderShop();
    expect(await screen.findByRole('alert')).toHaveTextContent('Network down');
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('button', { name: 'Add Lamp to cart' })).toBeVisible();
  });
});
