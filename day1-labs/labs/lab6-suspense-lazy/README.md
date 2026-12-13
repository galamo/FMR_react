# Lab 6 — `use()`, Suspense and lazy loading

**Code splitting per sub-route, and reading promises with `use()`**

## What this example shows

| Route | What you see |
|---|---|
| **Without → Sub-routes: eager imports** | `#/without-lazy/{reports,analytics,settings}`: sub-pages imported statically. The **module log** shows all three heavy modules evaluated before the page renders. |
| **With → Sub-routes: React.lazy** | `#/with-lazy/...`: each sub-page is `React.lazy(() => import(...))` behind one `<Suspense>` around the outlet. The first visit requests the chunk (1.2 s simulated network) and shows a skeleton; the next visit is instant. Optional *prefetch on hover*. |
| **Without → Data: useEffect fetch** | Fetch in `useEffect` + `useState` in each component. The child only mounts after the parent's data arrives, so its request starts late: a **waterfall** (≈ 2.4 s). |
| **With → Data: use() + Suspense** | The parent starts both requests at once; the cards read them with `use(promise)`. One `<Suspense>` boundary, ≈ 1.2 s, no loading state, no effects. Optional: switch region inside `startTransition` to keep the old cards. |
| **Flow → How it runs** | Animated flows: eager vs lazy sub-routes, and `useEffect` vs `use()`. |

## Key concepts in the code

| Concept | Where |
|---|---|
| Nested hash routes (`#/<route>/<sub>`) | `src/components/SubrouteLayout.tsx`, `useHashPath` in `shared/ui/LabShell.tsx` |
| Static imports (eager) | `src/pages/EagerSubroutesPage.tsx`, `src/eager/*` |
| `React.lazy` + `<Suspense>` around the outlet, memoised loaders for prefetch | `src/pages/LazySubroutesPage.tsx`, `src/lazy/*` |
| When a module is evaluated | `src/pages/makeHeavyPage.tsx`, `src/moduleLog.ts` |
| Fetch-on-render waterfall | `src/pages/UseEffectDataPage.tsx` |
| `use(promise)`, cached promises, parallel requests | `src/pages/UseSuspenseDataPage.tsx`, `src/data/salesApi.ts` (→ `GET /api/sales/*`) |

> `use()` needs a **stable** promise. Creating one inside the component that calls `use()` makes a new promise every render and suspends forever, so promises are cached by key (`salesApi.ts`). In a real app, a framework or data library does this.
> In dev, Vite serves each file separately, so you can also watch the lazy files arrive in the Network tab. In `vite build` they become separate chunks.

## How to run

```bash
npm run lab6
npm run typecheck:lab6
npm run lint:lab6
```

> **Needs the lab API.** Start it first in a second terminal: `npm run api` (see [`api/README.md`](../../../api/README.md)). The tests don't need it.

> Open DevTools → **Network** on the *Data* routes: with `useEffect` the `summary` and `top-products` requests run one after the other (waterfall); with `use()` + Suspense they start together. A region you already loaded is served from the promise cache (no request) until you press **↻ Refetch**.
