# Lab 19 — memo, transitions and debounce

**Keep input responsive, render less often, skip unchanged rows**

Source plan: `plan/plans_examples/example-plans/11-*.md`

## What this example shows

| Route | What you see |
|---|---|
| **Without → Blocking, broken debounce, plain rows** | The 3000-row list updates synchronously; the debounced function is re-created every render (no merging); rows re-render on every parent tick. |
| **With → Transition, debounce, memo** | `startTransition` for the list, `useMemo(() => debounce(…))` with cancel on unmount, `memo(Row)` + `useCallback`. |
| **Flow → How it runs** | Typing with a transition vs a debounce; a parent tick with and without memo. |

## Key concepts in the code

| Concept | Where |
|---|---|
| Transition | `src/TransitionFilter.tsx` |
| Debounce | `src/DebouncedFilter.tsx`, `src/debounce.ts` |
| memo + useCallback | `src/SelectableList.tsx`, `src/Row.tsx` |

**Overlap / notes:** Lab 8 (useTransition), Lab 7 (useDeferredValue), Lab 10/Lab 2 (memo).

## Use case: two independent product charts

At the bottom of both the **Without** and **With** pages, two pie charts aggregate the same local catalog. **Product categories** selects which categories to sum on the left. **Price range** selects which products to count on the right, with $1–$10, $10–$20, and $20–$30 bands. The first two bands exclude their upper endpoint.

Open the browser console and change one dropdown at a time:

- **Without:** either change runs both aggregations.
- **With:** each `useMemo` depends on its own filter, so only the relevant aggregation runs again. The components can still render. Strict Mode may log a calculation twice in development.

See `src/ProductAggregations.tsx` and `src/productData.ts`.

## How to run

```bash
npm run lab19
npm run typecheck:lab19
npm run lint:lab19
```
