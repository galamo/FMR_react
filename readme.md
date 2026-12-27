# FMR React

Advanced React course, taught live. Syllabus: [`docs/Advanced_React_Course_Syllabus_FReady.md`](docs/Advanced_React_Course_Syllabus_FReady.md) · Plans: [Day 1](plan/Day1_Labs_Plan.md) · [Day 2](plan/Day2_Labs_Plan.md)

## Course layout and setup

```
FMR_react/
  package.json    npm workspace root: install once, run everything from here
  api/            ONE real Node.js + Express API for every day (port 4000)
  shared/         types, data, UI kit, API client, test setup: used by every day
  day1-labs/      Day 1: Modules 1–4 (+ extra and syllabus demo labs)
  day2-labs/      Day 2: Modules 5–8
  day3-labs/      Day 3: Modules 9–12 (Module 9 and 10 labs ready)
```

Every lab uses one running example, **ShopOps** (orders, products, customers, notes), and calls the same API with real HTTP requests (open DevTools → Network).

**Prerequisites:** Node.js 20+, npm, port 4000 free.

```bash
npm install               # once, at the course root
npm run api               # terminal 1: the course API on http://localhost:4000 (keep it running)
npm run day1 -- lab1      # terminal 2: a Day 1 lab (lab1 … lab21)
npm run day2 -- lab5      #             a Day 2 lab (lab5 … lab8)
npm run day3 -- lab9a     #             a Day 3 lab (lab9a … lab9d)
npm run day3 -- harness   #             the Day 3 harness
```

Inside a day folder the short form works too: `cd day2-labs && npm run lab5`, `npm run test:lab5`.

## Day 1 labs

All Day 1 labs live in [`day1-labs/`](day1-labs/README.md). Labs 1–4 have a worked example, exercises with tests, and solutions that are gitignored until you run `npm run publish:labN`. Labs 5–21 are demo labs: each one has a **Without** and a **With** route for the same UI (sometimes a **Compare** route too), plus a **Flow** route with an "About this example" card and an animated, step-by-step diagram of what React does.

### Lab 1: React alignment (Module 1)

A shared mental model before going deeper: how React fits on top of HTML, CSS and JS, the Rules of React (pure components, no mutating props, Hooks at the top level), deriving data instead of syncing state, and organizing code by feature folder.

- **Example:** an Order Summary widget built twice. The legacy version breaks the rules, and the refactored version has one state owner, pure children, and data flowing down with events flowing up.
- **Exercises:** a diagnostic (the CartBadge prop-to-state bug), a code review of an invoice widget, and splitting a monolith into `features/invoices/`.

### Lab 2: Rendering and the diffing algorithm (Module 2)

What actually happens after `setState`: render → reconcile → commit → layout effect → paint → effect. How React decides whether to reuse or remount (element type, position in the tree, `key`), automatic batching, and the Strict Mode double render.

- **Example:** a Kanban task board with a live **Render timeline** showing every render, effect, mount and unmount.
- **Exercises:** predict and fix a list that breaks on reorder (index keys), and fix a form that remounts by accident, then reset it on purpose with `key`.

### Lab 3: Advanced TypeScript for component APIs (Module 3)

Using types as the contract of a component: discriminated unions and exhaustive checks, generic components, mapped types with `keyof` and `T[K]`, `satisfies`, typed refs and props, and validating `unknown` data with type guards instead of `as`.

- **Example:** a typed orders table that goes from `unknown` → type guard → `AsyncState<Order[]>` → `AsyncView` → generic `DataTable<T>`.
- **Exercises:** model an Alert with a discriminated union so wrong props don't compile (graded by type tests), and build a generic `Select<T>` and a `useFetchJson` with no `any` or `as`.

### Lab 4: Effects and reusable behavior (Module 4)

When you need an Effect and when you don't. Anything you can calculate goes in render, user actions go in event handlers, and syncing with something outside React goes in an Effect with cleanup. The lab also covers race conditions and cancellation (`AbortController`), `useLayoutEffect` for measuring, and extracting custom Hooks.

- **Example:** a live product search with a debounce, the latest request always winning, an online badge, a keyboard shortcut and a measured tooltip. An API panel sets the server's delay so you can see races.
- **Exercises:** repair an order lookup with three effect bugs (a race, a missing cleanup, a stale closure), and extract `useInterval`, `useEventListener` and `useLatestRequest` from a dashboard.

## Extra labs: async rendering and data fetching

### Lab 5: Race conditions in data fetching

A reports dashboard with type and price filters. The API answers after a random 2–5 s, so a request sent first can come back last.

- **Without:** every response calls `setReport`, so a late answer overwrites a newer one and the data no longer matches the filters.
- **With:** an `isMounted` flag per Effect run, set to `false` in cleanup, so late responses are ignored. **⚡ Demo the race** and a request log make the bug visible.

### Lab 6: `use()`, Suspense and lazy loading

Code splitting per sub-route, and reading promises with `use()`.

- **Without:** sub-pages imported statically (all heavy modules load up front), and data fetched in `useEffect`, which creates a parent → child waterfall (≈ 2.4 s).
- **With:** `React.lazy` per sub-route behind one `<Suspense>`, and both requests started at once and read with `use(promise)` (≈ 1.2 s, no loading state, no effects).

### Lab 7: `useDeferredValue`

A search over 5,000 products with a deliberately slow result list.

- **Without:** one state feeds the input and the list, so every keystroke waits for the slow render.
- **With:** `useDeferredValue(query)` keeps the input instant while the list renders in the background, dimmed while stale.

### Lab 8: `useTransition`

Non-urgent updates, and how they differ from `useDeferredValue`.

- **Without:** switching to a slow tab freezes the page, and a second click is handled late.
- **With:** `startTransition` keeps the old tab visible with a pending spinner, and a new click interrupts the slow render. A **Compare** route explains when to use `useDeferredValue` and when to use `useTransition`.

## Syllabus examples (labs 9–21)

Built from the plans in [`plan/plans_examples/example-plans/`](plan/plans_examples/example-plans/) (plan 01 → Lab 9, … plan 13 → Lab 21). Labs marked **API** need `npm run api` running.

| Lab | Topic | Without → With | API | Overlaps with |
|---|---|---|---|---|
| [9](day1-labs/labs/lab9-declarative-ui/README.md) | Declarative UI | Imperative DOM task list (with a counter bug) → state, props and derived values | | Lab 1 |
| [10](day1-labs/labs/lab10-render-keys-memo/README.md) | Render, keys and `memo` | Index keys and a row declared inside its parent → stable keys, state vs ref, `memo` with render counters | | Lab 2 |
| [11](day1-labs/labs/lab11-typescript-component-apis/README.md) | TypeScript component APIs | `any`, optional props and `as` casts → unions with `never` checks, generics, `satisfies`, Zod | | Lab 3 |
| [12](day1-labs/labs/lab12-effects-refs-custom-hook/README.md) | Effects, refs, custom hook | No cleanup, no abort → `useFetch` with abort, cleaned interval, `useLayoutEffect` vs `useEffect` | ✓ | Labs 4, 5 |
| [13](day1-labs/labs/lab13-state-ownership/README.md) | State ownership | State synced with effects, props drilled → derived state, uncontrolled input, reducer + context | | Lab 1 |
| [14](day1-labs/labs/lab14-server-state/README.md) | Server state without a cache library | Response copied into state, last answer wins → one owner hook with abort and explicit loading / error / empty states | ✓ | Labs 4, 5 |
| [15](day1-labs/labs/lab15-forms-and-use/README.md) | Forms, optimistic UI, `use()` | Manual pending flag, waiting list, fetch on mount → `useActionState`, `useFormStatus`, `useOptimistic`, `use(promise)` | ✓ | Lab 6 |
| [16](day1-labs/labs/lab16-composition/README.md) | Composition | Config props, div table, `forwardRef`, drilling → `children` slots, MUI, `ref` as a prop, `<Context value>` | | Labs 1, 3, 13 |
| [17](day1-labs/labs/lab17-server-components/README.md) | Server Components (simulated) | Client fetch in `useEffect` → server-rendered HTML, a client island, a server function + revalidate | ✓ | – |
| [18](day1-labs/labs/lab18-web-vitals/README.md) | Core Web Vitals | Late banner (CLS) and slow rows (INP) → reserved space and cheap rows, measured live with `web-vitals` | ✓ | Labs 7, 8 |
| [19](day1-labs/labs/lab19-render-performance/README.md) | `memo`, transitions, debounce | Blocking filter, debounce re-created each render, plain rows → `startTransition`, `useMemo(debounce)`, `memo` + `useCallback` | | Labs 2, 7, 8, 10 |
| [20](day1-labs/labs/lab20-lazy-and-boundaries/README.md) | Lazy loading and error boundaries | Static import, one crash blanks the page → `React.lazy` + Suspense + a feature `ErrorBoundary` with Retry | ✓ | Lab 6 |
| [21](day1-labs/labs/lab21-list-to-details/README.md) | List to details with React Router | `<a href>` full reloads lose state → `Routes`, `Link`, `useParams` | | – |



## Day 2 labs

All Day 2 labs live in [`day2-labs/`](day2-labs/README.md) (plan: [`plan/Day2_Labs_Plan.md`](plan/Day2_Labs_Plan.md)). The scheduled labs (5–8) each have one realistic example, two exercises with tests (Exercise 2 is stretch-safe), gitignored solutions (`npm run publish:labN`), a **How it runs** page with animated flows, and a README with a "UI flows: what to click and what to watch" table.

### Lab 5: State ownership (Module 5)
An **Orders Desk**. The status filter and search live in the URL (Back/Forward work, links can be shared). The selection lives in a reducer and is pruned when the filter changes, in the event handler, not an Effect. Context value identity is shown with render counters. A second page mounts two widgets as **two React roots** that share one host store through `useSyncExternalStore`. The exercises fix a panel that copies state with Effects, then build that shared host store.

### Lab 6: Server state with TanStack Query (Module 6)
An **Inventory** widget and a **Low-stock** widget, in two roots, share **one `QueryClient`**. A restock writes to the cache optimistically, rolls back if the server fails, and refetches once. Keys put the tenant first. `keepPreviousData` keeps a filter switch smooth, `select` derives a slice. The exercises turn a `useState` copy into a cache-owned mutation, and scope the cache by tenant (cancel on switch, remove on sign-out).

### Lab 7: Forms, Actions and optimistic UI (Module 7)
A **customer editor** that submits through a form Action:
- `useActionState` holds the result and `useFormStatus` disables the button;
- 422 field errors are linked with `aria-describedby`;
- a failed save keeps what you typed.

A `use()` + Suspense summary reloads after each save, and order notes appear instantly with `useOptimistic`. A comparison page writes the same field with useState, an Action, and a mutation. The exercises build an accessible product form and optimistic notes.

### Lab 8: Composition and component contracts (Module 8)
A **panel kit** packaged like a real library:
- a compound `Panel` with slots;
- a `Disclosure` that is controlled *or* uncontrolled (enforced by its type);
- a `SearchField` with `ref` as a prop and a `{ focus, clear }` handle;
- a public `index.ts`, `exports` and `peerDependencies`.

Another team's widget, in its own root, imports only the public entry, and ESLint blocks deep imports. The exercises turn a 12-prop config component into slots, then package the kit and consume it.

### [Lab 9: React `use()` with an insurance API](day2-labs/labs/lab9-use-hook/README.md) (bonus)
Start an insurance request before the details component renders, then read the same promise with `use()`. A configurable API delay exposes the Suspense spinner; a simulated HTTP error shows how to retry with a fresh promise.

## Day 3 labs

Day 3 lives in [`day3-labs/`](day3-labs/README.md) (plan: [`plan/Day3_Labs_Plan.md`](plan/Day3_Labs_Plan.md)). The harness command is `npm run day3 -- harness`.

**Module 9: modern React.** Each lab has one example, two exercises with tests, and gitignored solutions (`npm run publish:lab9a`).

| Lab | Run | Topic |
|---|---|---|
| [Lab 9a](day3-labs/labs/lab9a-activity/README.md) | `npm run day3 -- lab9a` | `Activity` |
| [Lab 9b](day3-labs/labs/lab9b-use-effect-event/README.md) | `npm run day3 -- lab9b` | `useEffectEvent` |
| [Lab 9c](day3-labs/labs/lab9c-view-transition/README.md) | `npm run day3 -- lab9c` | `ViewTransition` and `addTransitionType` |
| [Lab 9d](day3-labs/labs/lab9d-server-components/README.md) | `npm run day3 -- lab9d` | Server Components, Server Functions, hydration |

**Module 10: measure performance.** Same structure as Module 9.

| Lab | Run | Topic |
|---|---|---|
| [Lab 10a](day3-labs/labs/lab10a-core-web-vitals/README.md) | `npm run day3 -- lab10a` | Core Web Vitals: LCP, INP and CLS, and the fields that explain them |
| [Lab 10b](day3-labs/labs/lab10b-field-and-lab/README.md) | `npm run day3 -- lab10b` | Field and lab data: Lighthouse, web-vitals and p75 |
| [Lab 10c](day3-labs/labs/lab10c-devtools-profiler/README.md) | `npm run day3 -- lab10c` | React DevTools Profiler: commits, flamegraph, ranked, why it rendered |
| [Lab 10d](day3-labs/labs/lab10d-profiler-component/README.md) | `npm run day3 -- lab10d` | The `<Profiler>` component: the six values of `onRender` |
| [Lab 10e](day3-labs/labs/lab10e-performance-monitor/README.md) | `npm run day3 -- lab10e` | `PerformanceMonitor` and the `withProfiler` higher-order component |
| [Lab 10f](day3-labs/labs/lab10f-performance-tracks/README.md) | `npm run day3 -- lab10f` | React Performance Tracks: Scheduler and Components |
| [Lab 10g](day3-labs/labs/lab10g-find-the-bottleneck/README.md) | `npm run day3 -- lab10g` | Long tasks, waterfalls, heavy bundles, excess renders, and which tool to open |
| [Lab 10h](day3-labs/labs/lab10h-measure-again/README.md) | `npm run day3 -- lab10h` | Practice: baseline, one change, measure again (10,000 users) |

**Testing.** [`lab_testing`](day3-labs/labs/lab_testing/README.md) is one user management app with static, unit, integration and e2e tests.

| Run | What it does |
|---|---|
| `npm run day3 -- lab_testing` | Open the app |
| `npm run day3 -- coverage:lab_testing` | Unit and integration tests, with coverage |
| `npm run day3 -- e2e:install` | Once: download Chromium for Playwright |
| `npm run day3 -- e2e:lab_testing:show` | Watch the e2e tests run in a browser |

## Commands

Run these from the course root:

| Command | What it does |
|---|---|
| `npm install` | Install the API and every day (one `node_modules`) |
| `npm run api` / `api:watch` | Start the course API on port 4000 (`API_PORT=4100 npm run api` for another port) |
| `npm run day1 -- lab3` / `npm run day2 -- lab6` / `npm run day3 -- harness` | Run any script of a day (`lab3`, `test:lab3`, `lint:lab3`, `publish:lab3`, …) |
| `npm test` | Every exercise test of every day (starters fail until solved) |
| `npm run verify` | Every solution of every day must pass |
| `npm run typecheck` / `lint` | Type check the API and every day / lint `api` + `shared` |

Inside a day folder, the per-lab scripts work directly:

| Command | What it does |
|---|---|
| `npm run labN` | Dev server for one lab |
| `npm run test:labN` | Exercise tests (Day 1: labs 1–4 · Day 2: labs 5–8) |
| `npm run typecheck:labN` / `lint:labN` | Type check / lint one lab |
| `npm run publish:labN` | Verify and publish a lab's solutions |

More detail: [`day1-labs/README.md`](day1-labs/README.md), [`day2-labs/README.md`](day2-labs/README.md), [`day3-labs/README.md`](day3-labs/README.md) (layout, solutions workflow) and [`api/README.md`](api/README.md) (every endpoint and the latency/failure headers).
