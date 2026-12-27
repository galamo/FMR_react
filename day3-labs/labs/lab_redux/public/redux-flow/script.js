'use strict';

// ---------------------------------------------------------------------------
// Content. Each step lights up one node, and `edges` are the arrows the packet
// travels to get there. The code is taken from the lab's src/ folder.
// ---------------------------------------------------------------------------

const LAMP = '{ id: 7, title: "Lamp", … }';
const emptyCart = { items: [] };
const idle = { status: 'idle', error: null, items: [] };
const loading = { status: 'loading', error: null, items: [] };
const loaded = { status: 'succeeded', error: null, items: [LAMP, '… 29 more'] };
const failed = { status: 'failed', error: 'Request failed with status 500', items: [] };

const PAGE_EFFECT = `useEffect(() => {
  void dispatch(fetchProducts());
}, [dispatch]);`;

const THUNK = `export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (_arg, { signal }) => {
    const response = await fetch(PRODUCTS_URL, { signal });
    if (!response.ok) throw new Error(…);

    const data = await response.json();
    return data.products;
  },
);`;

const syncSteps = [
  {
    node: 'ui', edges: [], state: { products: loaded, cart: emptyCart },
    title: 'The user clicks “Add to cart”',
    text: 'The component does not touch the cart. It only calls dispatch and says what the user did. The products were loaded earlier.',
    file: 'components/ProductCard.tsx',
    code: `<button onClick={() => dispatch(addToCart(product.id))}>
  Add to cart
</button>`,
  },
  {
    node: 'action', edges: ['ui-action'], packet: 'addToCart(7)', state: { products: loaded, cart: emptyCart },
    title: 'An action describes what happened',
    text: 'addToCart(7) is an action creator. It returns a plain object: a type (slice name / reducer name) and a payload with the data. createSlice generated it for us.',
    file: 'The action object',
    code: `{
  type: 'cart/addToCart',
  payload: 7
}`,
  },
  {
    node: 'mw', edges: ['action-mw'], packet: 'action', state: { products: loaded, cart: emptyCart },
    title: 'Middleware sees the action first',
    text: 'Every dispatched value passes through the middleware before the reducers. The thunk middleware only cares about functions. This is a plain object, so it goes straight on.',
    file: 'The idea of the thunk middleware',
    code: `if (typeof action === 'function') {
  return action(dispatch, getState);
}
return next(action); // ← plain object: continue`,
  },
  {
    node: 'reducer', edges: ['mw-reducer'], packet: 'cart/addToCart', state: { products: loaded, cart: emptyCart },
    title: 'The reducer calculates the next state',
    text: 'The store calls the reducers with the current state and the action. Only the cart slice handles this type. The code looks like a mutation, but Immer turns it into a new object and leaves the old one unchanged.',
    file: 'store/cartSlice.ts',
    code: `addToCart(state, action: PayloadAction<number>) {
  const item = state.items.find(
    (i) => i.productId === action.payload);
  if (item) item.quantity += 1;
  else state.items.push(
    { productId: action.payload, quantity: 1 });
}`,
  },
  {
    node: 'state', edges: ['reducer-state'], packet: 'new state', state: { products: loaded, cart: { items: ['{ productId: 7, quantity: 1 }'] } },
    title: 'The store saves the new state',
    text: 'state.cart is now a new object. state.products is the same object as before, because its reducer had nothing to do. The store then notifies its subscribers.',
    file: 'store/store.ts',
    code: `configureStore({
  reducer: {
    products: productsReducer,
    cart: cartReducer,
  },
});`,
  },
  {
    node: 'selector', edges: ['state-selector'], packet: 'state', state: { products: loaded, cart: { items: ['{ productId: 7, quantity: 1 }'] } },
    title: 'Selectors read what each component needs',
    text: 'useSelector runs its selector again and compares the result with the previous one. The header’s count went from 0 to 1. A component whose result is the same is not re-rendered by Redux.',
    file: 'store/cartSlice.ts',
    code: `export const selectCartCount = (state: RootState) =>
  state.cart.items.reduce(
    (sum, item) => sum + item.quantity, 0);`,
  },
  {
    node: 'ui', edges: ['selector-ui'], packet: 'count: 1', state: { products: loaded, cart: { items: ['{ productId: 7, quantity: 1 }'] } },
    title: 'React re-renders, and the loop is closed',
    text: 'The header shows 1. The button never told the header anything: both only know the store. The next click starts the same loop again.',
    file: 'components/Header.tsx',
    code: `const count = useAppSelector(selectCartCount);

<span className="cart-count">{count}</span>`,
  },
];

const requestSteps = [
  {
    node: 'ui', edges: [], state: { products: idle, cart: emptyCart },
    title: 'The products page appears',
    text: 'After the first render, the effect asks for the products. The component does not call fetch itself.',
    file: 'pages/ProductsPage.tsx', code: PAGE_EFFECT,
  },
  {
    node: 'action', edges: ['ui-action'], packet: 'thunk ƒ', state: { products: idle, cart: emptyCart },
    title: 'This time we dispatch a function',
    text: 'fetchProducts() does not return a plain object. It returns a function, called a thunk. A reducer could not handle that, so something must catch it first.',
    file: 'store/productsSlice.ts', code: THUNK,
  },
  {
    node: 'mw', edges: ['action-mw'], packet: 'thunk ƒ', state: { products: idle, cart: emptyCart },
    title: 'The thunk middleware runs the function',
    text: 'The middleware sees a function, stops it here, and calls it with dispatch and getState. The function can now do async work and dispatch real actions when it has news.',
    file: 'The idea of the thunk middleware',
    code: `if (typeof action === 'function') {
  return action(dispatch, getState); // ← we are here
}
return next(action);`,
  },
  {
    node: 'reducer', edges: ['mw-reducer'], packet: 'pending', state: { products: idle, cart: emptyCart },
    title: 'First news: pending',
    text: 'Before the request starts, createAsyncThunk dispatches a plain action: products/fetchProducts/pending. The products slice handles it in extraReducers, because the action was not created by the slice’s own reducers.',
    file: 'store/productsSlice.ts',
    code: `.addCase(fetchProducts.pending, (state) => {
  state.status = 'loading';
  state.error = null;
})`,
  },
  {
    node: 'state', edges: ['reducer-state'], packet: 'new state', state: { products: loading, cart: emptyCart },
    title: 'The state says “loading”',
    text: 'Loading is ordinary state, like everything else. Any component can read it.',
    file: 'store/productsSlice.ts',
    code: `export interface ProductsState {
  items: Product[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}`,
  },
  {
    node: 'api', edges: ['mw-api'], packet: 'GET /products', state: { products: loading, cart: emptyCart },
    title: 'The thunk calls the API',
    text: 'Now the real HTTP request leaves. This is the only place that talks to the outside world. The reducers stay pure.',
    file: 'store/productsSlice.ts', code: THUNK,
  },
  {
    node: 'ui', edges: ['state-selector', 'selector-ui'], packet: 'loading', state: { products: loading, cart: emptyCart },
    title: 'Meanwhile, the page shows skeletons',
    text: 'The selector returned a new status, so the page re-rendered. The app is not blocked while the request is on its way: the user can still open the cart.',
    file: 'pages/ProductsPage.tsx',
    code: `const status = useAppSelector(selectProductsStatus);

{status === 'loading' && <Skeletons />} // simplified`,
  },
];

const asyncSteps = [
  ...requestSteps,
  {
    node: 'mw', edges: ['api-mw'], packet: '200 + JSON', state: { products: loading, cart: emptyCart },
    title: 'The response comes back to the thunk',
    text: 'The value the thunk returns becomes the payload of a second plain action, and createAsyncThunk dispatches it.',
    file: 'The action object',
    code: `{
  type: 'products/fetchProducts/fulfilled',
  payload: [ { id: 7, title: 'Lamp', … }, … ]
}`,
  },
  {
    node: 'reducer', edges: ['mw-reducer'], packet: 'fulfilled', state: { products: loading, cart: emptyCart },
    title: 'The reducer handles fulfilled',
    text: 'From here on it is the same loop as “Add to cart”: a plain action, a reducer, a new state.',
    file: 'store/productsSlice.ts',
    code: `.addCase(fetchProducts.fulfilled, (state, action) => {
  state.status = 'succeeded';
  state.items = action.payload;
})`,
  },
  {
    node: 'state', edges: ['reducer-state'], packet: 'new state', state: { products: loaded, cart: emptyCart },
    title: 'The products are in the store',
    text: 'The product page, the cart page and the selectors all read this one copy. The cart keeps only product ids.',
    file: 'store/productsSlice.ts',
    code: `export const selectProducts = (state: RootState) =>
  state.products.items;`,
  },
  {
    node: 'ui', edges: ['state-selector', 'selector-ui'], packet: '30 products', state: { products: loaded, cart: emptyCart },
    title: 'The page shows the products',
    text: 'One dispatch from the component went around the loop twice: once for pending, once for fulfilled.',
    file: 'pages/ProductsPage.tsx',
    code: `{products.map((product) => (
  <ProductCard key={product.id} product={product} />
))}`,
  },
];

const errorSteps = [
  ...requestSteps,
  {
    node: 'mw', edges: ['api-mw'], packet: 'error 500', state: { products: loading, cart: emptyCart },
    title: 'The API answers with an error',
    text: 'fetch does not throw on a 500, so the thunk checks response.ok and throws. createAsyncThunk catches it and dispatches rejected instead of fulfilled.',
    file: 'The action object',
    code: `{
  type: 'products/fetchProducts/rejected',
  error: { message: 'Request failed with status 500' }
}`,
  },
  {
    node: 'reducer', edges: ['mw-reducer'], packet: 'rejected', state: { products: loading, cart: emptyCart },
    title: 'The reducer handles rejected',
    text: 'A failure is just another action. It travels the same way as a success.',
    file: 'store/productsSlice.ts',
    code: `.addCase(fetchProducts.rejected, (state, action) => {
  state.status = 'failed';
  state.error =
    action.error.message ?? 'Something went wrong';
})`,
  },
  {
    node: 'state', edges: ['reducer-state'], packet: 'new state', state: { products: failed, cart: emptyCart },
    title: 'The error is saved in the state',
    text: 'The status is now failed, and the message is available to any component that wants to show it.',
    file: 'store/productsSlice.ts',
    code: `export const selectProductsError = (state: RootState) =>
  state.products.error;`,
  },
  {
    node: 'ui', edges: ['state-selector', 'selector-ui'], packet: 'failed', state: { products: failed, cart: emptyCart },
    title: 'The page shows the error and a retry button',
    text: '“Try again” dispatches the same thunk, and the loop starts over from the beginning.',
    file: 'pages/ProductsPage.tsx',
    code: `<p>Could not load the products: {error}</p>
<button onClick={() => void dispatch(fetchProducts())}>
  Try again
</button>`,
  },
];

const scenarios = { sync: syncSteps, async: asyncSteps, error: errorSteps };

// ---------------------------------------------------------------------------
// Player
// ---------------------------------------------------------------------------

const $ = (id) => document.getElementById(id);
const scenarioButtons = document.querySelectorAll('[data-scenario]');
const packet = $('packet');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const AUTOPLAY_MS = 5000;

let scenario = 'sync';
let index = 0;
let frame = 0;
let timer = 0;

/** Turns the state into short lines. Strings that stand for objects are printed without quotes. */
function stateLines(state) {
  const list = (items) => (items.length ? ['  items: [', ...items.map((i) => `    ${i},`), '  ],'] : ['  items: [],']);
  const { products, cart } = state;
  return [
    'products: {',
    `  status: '${products.status}',`,
    `  error: ${products.error ? `'${products.error}'` : 'null'},`,
    ...list(products.items),
    '},',
    'cart: {',
    ...list(cart.items),
    '}',
  ];
}

function renderState(step, previous) {
  const lines = stateLines(step.state);
  // The set of lines is enough for a diff here: no changed line repeats an old one.
  const old = new Set(stateLines((previous ?? step).state));
  $('state').replaceChildren(
    ...lines.map((line) => {
      const row = document.createElement('span');
      row.textContent = line;
      if (!old.has(line)) row.className = 'changed';
      return row;
    }),
  );
}

/** Moves the packet along the step's arrows, then calls done. */
function animate(step, done) {
  cancelAnimationFrame(frame);
  packet.toggleAttribute('hidden', true);
  if (!step.edges.length || reducedMotion.matches) return done();

  const text = packet.querySelector('text');
  const rect = packet.querySelector('rect');
  packet.toggleAttribute('hidden', false);
  text.textContent = step.packet;
  const width = text.getComputedTextLength() + 24;
  rect.setAttribute('width', width);
  rect.setAttribute('x', -width / 2);

  const paths = step.edges.map($);
  let current = 0;
  let start = null;

  function tick(now) {
    start ??= now;
    const progress = Math.min((now - start) / 900, 1);
    const path = paths[current];
    const point = path.getPointAtLength(progress * path.getTotalLength());
    packet.setAttribute('transform', `translate(${point.x} ${point.y})`);
    if (progress === 1) {
      current += 1;
      start = now;
    }
    if (current < paths.length) {
      frame = requestAnimationFrame(tick);
    } else {
      packet.toggleAttribute('hidden', true);
      done();
    }
  }
  frame = requestAnimationFrame(tick);
}

function highlight(node) {
  document.querySelectorAll('[data-node]').forEach((el) => el.classList.toggle('active', el.dataset.node === node));
}

function render() {
  const steps = scenarios[scenario];
  const step = steps[index];

  scenarioButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.scenario === scenario)));
  $('count').textContent = `Step ${index + 1} of ${steps.length}`;
  $('title').textContent = step.title;
  $('text').textContent = step.text;
  $('file').textContent = step.file;
  $('code').textContent = step.code;
  renderState(step, steps[index - 1]);

  $('back').disabled = index === 0;
  $('next').textContent = index === steps.length - 1 ? 'Start over' : 'Next step';

  document.querySelectorAll('.edges path').forEach((p) => p.classList.toggle('active', step.edges.includes(p.id)));
  highlight(null);
  animate(step, () => highlight(step.node));
}

function pause() {
  clearInterval(timer);
  timer = 0;
  $('play').textContent = 'Play';
}

function next() {
  index = (index + 1) % scenarios[scenario].length;
  render();
}

function back() {
  if (index === 0) return;
  index -= 1;
  render();
}

function togglePlay() {
  if (timer) return pause();
  $('play').textContent = 'Pause';
  next();
  timer = setInterval(() => {
    if (index === scenarios[scenario].length - 1) pause();
    else next();
  }, AUTOPLAY_MS);
}

scenarioButtons.forEach((button) =>
  button.addEventListener('click', () => {
    pause();
    scenario = button.dataset.scenario;
    index = 0;
    render();
  }),
);
$('next').addEventListener('click', () => { pause(); next(); });
$('back').addEventListener('click', () => { pause(); back(); });
$('play').addEventListener('click', togglePlay);

render();
