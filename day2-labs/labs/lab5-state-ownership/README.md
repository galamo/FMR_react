# Lab 5 — State ownership and boundaries

**Day 2 · Module 5 · 65 minutes** (lecture 20 · example 10 · exercises 35)

## What this example shows

An **Orders Desk** for the Acme tenant, plus two smaller demos. Every value has exactly **one owner**: orders come from the lab API (server state), the filters live in the **URL** (navigation state), the selection is one **`useReducer`** (local UI state), and the visible rows and totals are **derived** during render. A second page shows when **Context** re-renders its consumers, and a third mounts **two separate React roots** that share the signed-in user through a host store and `useSyncExternalStore`.

```mermaid
flowchart LR
  Host[Host page<br/>hostStore: user] -->|useSyncExternalStore| H[Root A: HeaderWidget]
  Host -->|useSyncExternalStore| O[Root B: OrdersWidget]
  URL[(URL: ?status&q)] --> D[OrdersDesk]
  API[(lab API: orders)] --> D
  D --> Sel[useReducer: selection]
  D --> Der[derived: visible rows, totals]
```

More diagrams: [`docs/ownership-map.md`](docs/ownership-map.md) · [`docs/host-boundaries.md`](docs/host-boundaries.md). The **How it runs** page in the lab animates both flows step by step.

## UI flows: what to click and what to watch

**1 · Orders desk** (`#/orders-desk`)

| You do | You see | Why |
|---|---|---|
| Pick **paid** in Status | the URL becomes `?status=paid`, rows filter at once | the URL owns the filter; rows are derived |
| Copy the URL into a new tab | the same filtered view | navigation state survives reloads and links |
| Press the browser's **Back** | the filter returns to "All statuses" | `popstate` → `useSyncExternalStore` → re-render |
| Tick **ORD-2043** (pending), then filter to **paid** | "Cancel 0 selected" | the filter's event handler also dispatches `prune` |
| Tick "Select all visible", then **Cancel N selected** | only the visible orders become *cancelled* (see Network: one `PATCH` per order) | "all" means all *visible*, derived from the rows |
| **Reset data** | the server reseeds its in-memory data | `POST /api/__reset` |

**2 · Context renders** (`#/context-renders`)

| You do | You see | Why |
|---|---|---|
| Checkbox **off**, press "Unrelated parent update" | every price tag's render counter goes up, even though they're `memo()` | the provider builds a new `value` object each render → every consumer re-renders |
| Checkbox **on**, press it again | counters stay the same; "not a consumer" never moves | `useMemo` keeps the same `value` until `currency` changes |
| Change the currency | all consumers re-render once | that is a real change |

**3 · Two roots, one host** (`#/two-roots`)

| You do | You see | Why |
|---|---|---|
| Switch user in the **header widget** | the orders widget (another root) follows | both read the host store with `useSyncExternalStore` |
| Click a **host** button | both widgets update | the host owns the session; widgets only read it, or *ask* via `set` |
| Switch between Ada and Grace | the orders widget's render count goes up, the tenant stays Acme | it selects two primitives (`name`, `tenantId`) |

## Key concepts in the code

| Concept | Where |
|---|---|
| Five kinds of state, one owner each (listed at the top) | `src/example/OrdersDesk.tsx` |
| The URL as an external store (`popstate` + `pushState`) | `src/example/useUrlState.ts` |
| Related transitions in a reducer (`toggle`, `selectAll`, `clear`, `prune`) | `src/example/selectionReducer.ts` |
| Derived data in render | `src/example/orderFilters.ts`, `OrderTable.tsx` |
| Controlled (status) vs uncontrolled (search) inputs | `src/example/FilterBar.tsx` |
| Update related state in the event handler, not an Effect | `OrdersDesk.tsx` → `changeStatus`, `changeQuery` |
| Context value identity, `<Context value>` shorthand (React 19), `use(Context)` | `src/example/ContextRendersDemo.tsx` |
| Host store + `useSyncExternalStore`, iframe `HostMessage` contract | `src/example/hostStore.ts` |
| A host page mounting two roots (and unmounting them safely) | `src/example/TwoRootsDemo.tsx` → `mountWidgets` |
| Server state with one owner (Lab 6 replaces it with TanStack Query) | `src/example/useTenantOrders.ts` |

## How to run

```bash
npm run api              # terminal 1: the lab API (orders, bulk cancel, reset)
npm run lab5            # terminal 2: Orders desk / Context renders / Two roots / How it runs / exercises
npm run test:lab5       # exercise tests (they fail until you solve them)
npm run typecheck:lab5
npm run lint:lab5
```

> The tests don't need the API: they run the same routes in-process.

---

## Exercise 1 — Filters and selection ownership (20 min)

**Problem:** `src/exercises/ex1-filters-selection/OrdersPanel.tsx` keeps the status filter in two places (parent and child) and syncs them with an Effect. The selection is four `useState`s that drift apart. A link to "paid orders" opens all orders, Back doesn't undo a filter, hidden orders stay selected, and "Select all" picks orders you can't see.

**Students do:**
1. Fill `OWNERSHIP.md`: for each value, its kind of state and its single owner.
2. Move `status` and `query` to the URL with the given `useUrlState` (`../../example/useUrlState`). Delete the sync Effect.
3. Implement `selectionReducer.ts` (`toggle`, `selectAll`, `clear`, `prune`) and use it with `useReducer`. Counts are derived from the Set.
4. Prune the selection in the filter's **event handler**.
5. Make `StatusSelect` controlled (`value` + `onChange`).

**Done when:** `npm run test:lab5 -- ex1` passes. The tests check:
- a URL with `?status=paid&q=ada` opens filtered;
- the Back button restores the previous filter;
- typing writes `?q=` to the URL;
- a hidden order is pruned from the selection;
- "Select all" and Cancel send only the visible ids;
- the reducer works on its own;
- no `useEffect` is left in `OrdersPanel.tsx`.

## Exercise 2 — Shared identity across two roots (15 min, stretch-safe)

**Problem:** the host mounts `HeaderWidget` and `OrdersWidget` with two `createRoot` calls (`mountWidgets.tsx`, given). Each widget copies the user into its own `useState`, so switching user in the header doesn't reach the orders widget. A shared Context can't help: the roots have no common parent.

**Students do:**
1. Finish `createHostStore<T>(initial)` in `hostStore.ts`:
   - `get` returns the current value;
   - `set` notifies subscribers, but skips an identical value (`Object.is`);
   - `subscribe` returns an unsubscribe function.
2. Finish `useHostStore(store, selector)` with `useSyncExternalStore`.
3. Use it in both widgets and delete the local copies.
4. Write the 3 lines of `CONTRACT.md`: what the host owns, what widgets may change, and how an iframe would get the same data.

**Done when:** `npm run test:lab5 -- ex2` passes. The tests check:
- the store notifies, unsubscribes and skips identical values;
- a switch in root A updates root B;
- a host change updates both roots;
- there is no "getSnapshot should be cached" or update-loop warning;
- both widgets unsubscribe on unmount;
- neither widget uses `useState` for the user.

---

## Going further

- [Choosing the state structure](https://react.dev/learn/choosing-the-state-structure) · [Sharing state between components](https://react.dev/learn/sharing-state-between-components)
- [Extracting state logic into a reducer](https://react.dev/learn/extracting-state-logic-into-a-reducer) · [Scaling up with reducer and context](https://react.dev/learn/scaling-up-with-reducer-and-context)
- [You might not need an Effect: adjusting state when a prop changes](https://react.dev/learn/you-might-not-need-an-effect)
- [`useSyncExternalStore`](https://react.dev/reference/react/useSyncExternalStore) · [`createContext`](https://react.dev/reference/react/createContext) (React 19 `<Context value>`)
- Warm-up demo of the same ideas, without exercises: Day 1, Lab 13 (`npm run day1 -- lab13` from the course root)
