# Lab 12 — Effects, refs and a custom hook

**Cleanup, abort, useLayoutEffect, and extracting useFetch**

Source plan: `plan/plans_examples/example-plans/04-*.md`

## What this example shows

| Route | What you see |
|---|---|
| **Without → No cleanup** | A fetch without abort (slow Users answer overwrites Posts), an interval with no cleanup that keeps ticking after unmount. |
| **With → Cleanup** | `useFetch` aborts on change/unmount and derives loading from a request key; the interval is cleared. |
| **Compare → useEffect vs useLayoutEffect** | A box measured and resized: flicker with `useEffect`, none with `useLayoutEffect`. |
| **Flow → How it runs** | Effect lifecycle: run, cleanup, re-run; and when layout effects run relative to paint. |

## Key concepts in the code

| Concept | Where |
|---|---|
| Custom hook with abort | `src/useFetch.ts` |
| Interval cleanup | `src/Ticks.tsx` |
| Layout effects | `src/LayoutCompare.tsx` |

**Overlap / notes:** Lab 4 (Effects & reusable behavior) and Lab 5 (race conditions).

## How to run

```bash
npm run api          # in another terminal: this lab calls /api/*
npm run lab12
npm run typecheck:lab12
npm run lint:lab12
```
