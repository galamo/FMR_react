import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { RootState } from './store';

export const PRODUCTS_URL = 'https://dummyjson.com/products';

/** The fields this lab uses. The API returns more. */
export interface Product {
  id: number;
  title: string;
  category: string;
  price: number; // dollars, e.g. 9.99
  rating: number;
  stock: number;
  thumbnail: string;
}

export interface ProductsState {
  items: Product[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: ProductsState = {
  items: [],
  status: 'idle',
  error: null,
};

/**
 * The async action. Reducers must be pure, so the HTTP call lives here.
 * createAsyncThunk dispatches three plain actions for us:
 *   products/fetchProducts/pending → fulfilled (with the data) or rejected (with the error)
 */
export const fetchProducts = createAsyncThunk<Product[], void, { state: { products: ProductsState } }>(
  'products/fetchProducts',
  async (_arg, { signal }) => {
    const response = await fetch(PRODUCTS_URL, { signal });
    // fetch does not throw on 404 or 500, so we do. A throw becomes the rejected action.
    if (!response.ok) throw new Error(`Request failed with status ${response.status}`);

    const data = (await response.json()) as { products: Product[] };
    return data.products; // becomes action.payload of fulfilled
  },
  {
    // Skip the request when it is already running or done
    // (StrictMode runs effects twice; the user can also navigate back to this page).
    condition: (_arg, { getState }) => {
      const { status } = getState().products;
      return status !== 'loading' && status !== 'succeeded';
    },
  },
);

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {}, // no sync actions: this slice only reacts to the thunk
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Something went wrong';
      });
  },
});

export const productsReducer = productsSlice.reducer;

export const selectProducts = (state: RootState) => state.products.items;
export const selectProductsStatus = (state: RootState) => state.products.status;
export const selectProductsError = (state: RootState) => state.products.error;
