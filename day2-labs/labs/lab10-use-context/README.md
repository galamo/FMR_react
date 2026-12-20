# Lab 10 · From prop drilling to `useContext`

A ShopOps order filter belongs to the whole workspace. A button deep in the sidebar toggles **Only open orders**, and the results in a separate branch respond. The workspace also has a tenant picker. Compare two implementations of the exact same behavior.

## Run it

From the course root (after `npm install`):

```bash
npm run day2 -- lab10
npm run day2 -- test:lab10
```

From `day2-labs/`, use `npm run lab10` and `npm run test:lab10`. This lab uses local data; the course API is not needed.

## What to click

1. **Without → Prop drilling.** Acme shows 3 orders. Click **Only open orders**: it shows 2 of 3, and the shipped order disappears. `WithoutContext` passes `tenant`, `onlyOpen`, and `toggleOnlyOpen` through `OrdersWorkspace` and `OrdersSidebar` to `StatusToggle`. The middle two only forward the props.
2. **With → useContext.** Repeat the same click. The button and results now get their values from `OrderFiltersProvider`, without changing the layout.
3. Keep the filter on and select **Globex**. Its 1 of 2 open orders appears. The tenant comes from a new parent prop; the provider's `onlyOpen` state stays on because the wrapper stays mounted.
4. **Flow → How it runs.** Use **Next** to step through the three prop hops, compare the context read, and trace the click back to provider state. A text equivalent is under **All steps as text**.

## The same branches, two ways to get data

```text
WithoutContext (owns onlyOpen)
├─ OrdersWorkspace (forwards filter props)
│  └─ OrdersSidebar (forwards filter props)
│     └─ StatusToggle (uses filter props)
└─ OrderResultsView (receives tenant and onlyOpen directly)

WithContext (receives tenant from the parent)
└─ OrderFiltersProvider tenant={tenant} (owns onlyOpen and wraps both branches)
   ├─ OrdersWorkspace (no filter props)
   │  └─ OrdersSidebar (no filter props)
   │     └─ StatusToggle → useOrderFilters()
   └─ OrderResults → useOrderFilters()
```

The wrapper publishes `{ tenant, onlyOpen, toggleOnlyOpen }` through React 19’s `<OrderFiltersContext value={...}>` syntax (`<OrderFiltersContext.Provider value={...}>` is the older form). `useOrderFilters()` calls `useContext` to get that value from the nearest matching provider above the caller.

On click, `StatusToggle` invokes the function from context. The function calls `setOnlyOpen(previous => !previous)` inside the provider. React then renders the consumers with the updated context value, so the button's pressed state and the result list stay in sync. `useState` owns the data; context makes it accessible. The lab still uses ordinary props at direct boundaries, such as the wrapper's `tenant` and the leaf's presentational children.

## Where to look

- [`WithoutContext.tsx`](src/example/WithoutContext.tsx) — the parent state and each prop hop.
- [`WithContext.tsx`](src/example/WithContext.tsx) — the wrapper, prop-free layout, and two consumers.
- [`OrderFiltersProvider.tsx`](src/example/OrderFiltersProvider.tsx) — `createContext`, `useContext`, the provider's props and functional state update.
- [`FlowPage.tsx`](src/FlowPage.tsx) — the animated walkthrough and text steps.

Try adding an active-filter badge outside the sidebar but inside the provider. Can it read `onlyOpen` without adding a single prop to the workspace or sidebar? For a value needed only by one direct child, keep using a regular prop.
