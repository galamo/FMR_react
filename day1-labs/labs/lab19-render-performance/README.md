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

## How to run

```bash
npm run lab19
npm run typecheck:lab19
npm run lint:lab19
```
