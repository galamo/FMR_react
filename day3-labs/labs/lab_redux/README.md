# Redux Toolkit · Shop and cart

A small shop with two pages. The product page, the cart page and the header all need the same cart, and none of them is a parent of the others. Redux keeps that shared state in one store.

## Run it

From the course root (after `npm install`):

```bash
npm run day3 -- lab_redux
npm run day3 -- test:lab_redux
```

From `day3-labs/`, use `npm run lab_redux` and `npm run test:lab_redux`. The products come from <https://dummyjson.com/products>, so you need an internet connection; the course API is not needed.

## Start with the diagram

Click **How Redux works** in the header, or open [`public/redux-flow/index.html`](public/redux-flow/index.html) directly in a browser. It steps through three scenarios: a normal action, a thunk that succeeds, and a thunk that fails. Each step shows the matching code and what changed in the state.

```text
UI ── dispatch ──▶ Action ──▶ Middleware ──▶ Reducer ──▶ State ──▶ Selector ──▶ UI
                                 │  ▲
                                 ▼  │
                             Products API
```

## What to click

1. Load the product page and watch **Store state, live** at the bottom: `status` goes from `loading` to `succeeded`.
2. Click **Add to cart** on two products. The header count and `state.cart` change together.
3. Open **Cart**. Change quantities, remove a product, clear the cart.
4. In the browser's DevTools (Network tab), block requests to `dummyjson.com` and refresh to see `failed`. Unblock and click **Try again**.
5. Install the Redux DevTools extension and repeat step 2. Every change has an action with a name.

The cart lives in memory, so refreshing the browser empties it.

## Where to look

| File | What it shows |
|---|---|
| [`store/store.ts`](src/store/store.ts) | `configureStore`: one key per slice, and the types inferred from it |
| [`store/cartSlice.ts`](src/store/cartSlice.ts) | `createSlice` with sync reducers, generated actions, and selectors |
| [`store/productsSlice.ts`](src/store/productsSlice.ts) | `createAsyncThunk`, and `extraReducers` for pending, fulfilled and rejected |
| [`store/hooks.ts`](src/store/hooks.ts) | Typed `useAppDispatch` and `useAppSelector` |
| [`main.tsx`](src/main.tsx) | `<Provider store={store}>` around the app |
| [`components/Header.tsx`](src/components/Header.tsx) | Reads the cart count with no props |

## Worth discussing

- **The cart stores only `{ productId, quantity }`.** Title and price stay in the products slice, so there is one copy to keep correct. `selectCartLines` joins the two.
- **The count and the total are not in the state.** They are calculated by selectors, so they can never disagree with the items.
- **`selectCartLines` uses `createSelector`.** It builds a new array, and `useSelector` compares by reference. Without memoization it would re-render after every action.
- **The thunk has a `condition`.** StrictMode runs effects twice in development, but only one request is sent.

## Try it

Add a `favorites` slice: a heart button on each product, and a count in the header. Which files change, and which do not?
