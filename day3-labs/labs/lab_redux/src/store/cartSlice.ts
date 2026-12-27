import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { selectProducts, type Product } from './productsSlice';
import type { RootState } from './store';

/** Only the id and quantity. Title and price already live in the products slice. */
export interface CartItem {
  productId: number;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
}

const initialState: CartState = { items: [] };

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  // These look like mutations, but Immer records them and produces a new state object.
  reducers: {
    addToCart(state, action: PayloadAction<number>) {
      const item = state.items.find((i) => i.productId === action.payload);
      if (item) item.quantity += 1;
      else state.items.push({ productId: action.payload, quantity: 1 });
    },
    decreaseQuantity(state, action: PayloadAction<number>) {
      const item = state.items.find((i) => i.productId === action.payload);
      if (!item) return;
      item.quantity -= 1;
      if (item.quantity === 0) state.items = state.items.filter((i) => i !== item);
    },
    removeFromCart(state, action: PayloadAction<number>) {
      state.items = state.items.filter((i) => i.productId !== action.payload);
    },
    clearCart(state) {
      state.items = [];
    },
  },
});

// createSlice generated one action creator per reducer: addToCart(7) → { type: 'cart/addToCart', payload: 7 }
export const { addToCart, decreaseQuantity, removeFromCart, clearCart } = cartSlice.actions;
export const cartReducer = cartSlice.reducer;

// ---------------------------------------------------------------------------
// Selectors: counts and totals are calculated from the state, never stored in it.
// ---------------------------------------------------------------------------

export const selectCartItems = (state: RootState) => state.cart.items;

export const selectCartCount = (state: RootState) =>
  state.cart.items.reduce((sum, item) => sum + item.quantity, 0);

export const selectQuantityInCart = (state: RootState, productId: number) =>
  state.cart.items.find((item) => item.productId === productId)?.quantity ?? 0;

export interface CartLine {
  product: Product;
  quantity: number;
  totalCents: number;
}

/**
 * Joins the two slices. It returns a new array, so it is memoized with createSelector:
 * without that, useSelector would see a "new" value and re-render after every action.
 */
export const selectCartLines = createSelector([selectCartItems, selectProducts], (items, products): CartLine[] =>
  items.flatMap(({ productId, quantity }) => {
    const product = products.find((p) => p.id === productId);
    // Work in cents: 0.1 + 0.2 is not 0.3 in floating point.
    return product ? [{ product, quantity, totalCents: Math.round(product.price * 100) * quantity }] : [];
  }),
);

export const selectCartTotalCents = createSelector([selectCartLines], (lines) =>
  lines.reduce((sum, line) => sum + line.totalCents, 0),
);
