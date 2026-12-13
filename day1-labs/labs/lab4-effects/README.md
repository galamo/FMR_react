# Lab 4 — Effects and reusable behavior

**Module 4 · 60 minutes** (lecture 20 · example 10 · exercises 30)

## What this example shows

A **live product search**: debounced input, results that always match the latest query, an online/offline badge, a `/` keyboard shortcut, and a tooltip that is positioned before the browser paints. Each concern sits where it belongs: in render, in an event handler, in an Effect, in a layout Effect, or in a ref.

```mermaid
flowchart TB
  Q0{"Calculated from props/state?"} -->|Yes| R["Render"]
  Q0 -->|No| Q1{"Caused by a user action?"}
  Q1 -->|Yes| H["Event handler"]
  Q1 -->|No| Q2{"Sync with an external system?"}
  Q2 -->|Yes| E["useEffect + cleanup"]
  Q2 -->|"Measure before paint"| LE["useLayoutEffect"]
```

Use the **API** panel (it sets the delay the Express server waits, via the `x-sim-latency` header): raise the max latency to 3000 ms and turn **Cancel stale requests** off. Type `c`, wait a moment, then type `able`. The results line gets marked **← stale!** when an old response arrives after a newer one.

More diagrams: [`docs/effect-lifecycle.md`](docs/effect-lifecycle.md) · [`docs/race-timeline.md`](docs/race-timeline.md).

## Key concepts in the code

| Concept | Where |
|---|---|
| Derive in render (filter + sort results) | `src/example/ProductSearch.tsx` → `visible` |
| Event handler, not Effect (clear + focus) | `ProductSearch.tsx` → Clear button |
| Debounce with Effect cleanup | `src/example/hooks/useDebouncedValue.ts` |
| Cancellation, latest request wins, derived loading | `src/example/hooks/useProductSearch.ts` |
| Latest handler in a ref, subscribe once | `src/example/hooks/useEventListener.ts` |
| Composing custom Hooks | `src/example/hooks/useOnlineStatus.ts` |
| `useLayoutEffect` to measure before paint | `src/example/Tooltip.tsx` |
| Refs for DOM nodes | `ProductSearch.tsx` → `inputRef` |
| Talking to an external system from an event | `src/example/ApiControls.tsx` → latency slider |

## How to run

```bash
npm run lab4
npm run test:lab4      # fake timers + the same API routes, in-process (no server needed)
npm run lint:lab4      # the starter exercises have react-hooks errors on purpose
```

> **Needs the lab API.** Start it first in a second terminal: `npm run api` (see [`api/README.md`](../../../api/README.md)). The tests don't need it.

---

## Exercise 1 — Repair the widget

**15 min · core**

Starting file: `src/exercises/ex1-repair-search/OrderLookup.tsx`

Three bug reports:

| | Symptom | Where to look |
|---|---|---|
| A | Typing `ada` quickly shows results for `a` | The search Effect: what happens to the old request? |
| B | The listener counter in the demo grows every time you close and reopen the lookup | The listener Effect: what does it return? |
| C | "Open for N s" is stuck at 1 | The interval: what value of `secondsOpen` does the callback see? |

Fix all three and keep every feature working. Bonus: get rid of the `react-hooks/set-state-in-effect` error by **deriving** "loading" instead of setting it.

**Done when:** `npm run test:lab4 -- ex1` passes.

## Exercise 2 — Extract hooks (stretch)

**15 min · stretch-safe**

Starting file: `src/exercises/ex2-extract-hooks/OrderDashboard.tsx`

The dashboard is correct, but every concern is an inline Effect, and two Effects only derive state.

1. Implement the three Hooks in `hooks/`. Their typed contracts and JSDoc are already written:
   - `useLatestRequest(key, request) → AsyncState<T>`
   - `useEventListener(type, handler)`
   - `useInterval(callback, delayMs | null)`
2. Use them in `OrderDashboard`.
3. Replace the two "derived state" Effects with calculations in render.

**Done when:** `npm run test:lab4 -- ex2` passes. The Hooks have their own unit tests, and the component file must contain **no `useEffect`**.

## Going further

- [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
- [Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects) · [Lifecycle of Reactive Effects](https://react.dev/learn/lifecycle-of-reactive-effects)
- [Fetching data: race conditions](https://react.dev/learn/synchronizing-with-effects#fetching-data)
- [Reusing Logic with Custom Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks)
- [`useLayoutEffect`](https://react.dev/reference/react/useLayoutEffect) · [Referencing Values with Refs](https://react.dev/learn/referencing-values-with-refs)
- Day 3 preview: [`useEffectEvent`](https://react.dev/reference/react/useEffectEvent)
