# Lab 10h: Measure, optimize, measure again

**Day 3 · Module 10**

The practice of Module 10. One screen with 10,000 users, a search box and a slow calculation.

```mermaid
flowchart LR
  M["Measure"] --> I["Identify"] --> O["Optimize one thing"] --> A["Measure again"]
  A --> I
```

**A good baseline**
- the same data, the same action, the same build, the same computer;
- several runs, and the **median** (the middle one), not the average;
- one change at a time. Two changes at once: you do not know which one helped.

## What this example shows

Each page has the same button. A script types “react” three times, and the median goes into one table.

| Step | Slowest letter | React render time | Elements in the list |
|---|---|---|---|
| 0 · Baseline | 397 ms | 878 ms | 10,000 |
| 1 · `memo` and `useMemo` | 377 ms | 542 ms | 10,000 |
| 2 · and `useDeferredValue` | 84 ms | 428 ms | 10,000 |
| 3 · `memo` and a virtual list | 21 ms | 13 ms | 16 |
| 0 · Baseline, with React Compiler | 195 ms | 176 ms | 10,000 |

One run on our test machine, in development. Your numbers will be different. The story should be the same.

**How to read it**
- **Slowest letter:** from the key until the letter is on the screen. This is what the user feels.
- **React render time:** all the `actualDuration` values for the whole word.
- **memo** removed a lot of React work, but the letter is still slow. The browser has to lay out thousands of rows.
- **useDeferredValue** does not make the work small. It lets the letter appear first.
- **The virtual list** removes the work.
- **React Compiler** did better than our `memo` by hand, with no change in the code, but the list is still in the page.

`memo`, `useDeferredValue` and the virtual list are here only to be measured. React Compiler and virtual lists are taught in Module 11.

## UI flows: what to click and what to watch

| You do | You see |
|---|---|
| **Baseline**: press the measure button | the first row of the table |
| Record the baseline in the React Profiler, type one letter | which component is the slowest, and why it rendered |
| The three other pages: measure | one more row each |
| Stop the server, run the Compiler version, measure the baseline | a row with “React Compiler” |

> The results are kept in the browser. Use Clear to start again.

## How to run

```bash
npm run day3 -- lab10h     # from the course root, or: cd day3-labs && npm run lab10h
npm run test:lab10h       # inside day3-labs/: exercise tests (they fail until you solve them)
npm run typecheck:lab10h
npm run lab10h:compiler      # the same lab with React Compiler (stop the other server first)
```

This lab does not need the course API.

---

## Exercise 1: Your baseline

**Files:** `src/exercises/ex1-baseline/median.ts` and `BASELINE.md`

**Students do:**
1. Write `median()`.
2. Open the Baseline page, record the same action five times in the React Profiler, and fill in `BASELINE.md`.

**Done when:** `npm run test:lab10h -- ex1` passes. The tests check that every cell is filled in and that the median is right. They cannot check your measurements.

## Exercise 2: The biggest bottleneck

**File:** `src/exercises/ex2-biggest-bottleneck/OrdersDashboard.tsx`

**Problem:** three parts render on every letter. Fix only the one that matters.

**Students do:** find it with the Profiler, write its name in `BIGGEST`, and fix it. `memo` alone is not enough: look at its prop.

**Done when:** `npm run test:lab10h -- ex2` passes.

---

## Going further

- [`<Profiler>`](https://react.dev/reference/react/Profiler)
- [React Compiler](https://react.dev/learn/react-compiler)
