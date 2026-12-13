# Lab 7 — `useDeferredValue`

**Keep typing responsive while a slow list catches up**

## What this example shows

A search over 5,000 products. The result list is **deliberately slow**: 250 rows × ~1.2 ms ≈ 300 ms per render (`src/components/SlowResults.tsx`).

| Route | What you see |
|---|---|
| **Without → Search: blocking render** | One state feeds the input and the list. Every keystroke waits for the slow render: *keystroke → screen* reads ~300–600 ms and the heartbeat turns red. |
| **With → Search: useDeferredValue** | `const deferredQuery = useDeferredValue(query)`. The input updates at once (≈ 1 ms); the list renders in the background, dimmed while stale (`query !== deferredQuery`). |
| **Flow → How it runs** | Animated flow of one keystroke in both versions. |

## Key concepts in the code

| Concept | Where |
|---|---|
| The blocking version | `src/pages/WithoutDeferredPage.tsx` |
| `useDeferredValue` + stale styling | `src/pages/WithDeferredPage.tsx` |
| `memo` on the slow list (required!) | `src/components/SlowResults.tsx` |
| Measuring: keystroke → commit, rAF heartbeat | `shared/ui/perf.tsx` |

> Without `memo`, the urgent render would re-render the slow list (with the old value) and nothing would improve.
> Unlike debounce there is no fixed delay: on a fast machine the deferred render follows right away, and it is interrupted by the next keystroke.

## How to run

```bash
npm run lab7
npm run typecheck:lab7
npm run lint:lab7
```
