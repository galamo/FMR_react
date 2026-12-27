import { configureStore } from '@reduxjs/toolkit';
import { cartReducer } from './cartSlice';
import { productsReducer } from './productsSlice';

/** A factory, so every test can start with its own empty store. */
export function createStore() {
  return configureStore({
    // One key per slice. This object is the shape of the whole state.
    reducer: {
      products: productsReducer,
      cart: cartReducer,
    },
    // configureStore already adds the thunk middleware and connects Redux DevTools.
  });
}

export const store = createStore();

export type AppStore = ReturnType<typeof createStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
