# Lab 10d: The Profiler component

**Day 3 · Module 10**

`<Profiler>` gives you the numbers of the Profiler tab inside your own code.

```tsx
import { Profiler, type ProfilerOnRenderCallback } from 'react';

const onRender: ProfilerOnRenderCallback = (id, phase, actualDuration, baseDuration, startTime, commitTime) => {
  console.table({ id, phase, actualDuration, baseDuration, startTime, commitTime });
};

<Profiler id="Dashboard" onRender={onRender}>
  <Dashboard />
</Profiler>
```

## Every value

| Value | Type | Meaning |
|---|---|---|
| `id` | `string` | the `id` prop: which Profiler is speaking |
| `phase` | `'mount' \| 'update' \| 'nested-update'` | why it rendered, see below |
| `actualDuration` | `number`, ms | time spent rendering the parts inside, in this commit. Skipped parts cost nothing |
| `baseDuration` | `number`, ms | an estimate: the time if every component inside had to render |
| `startTime` | `number`, ms | when React started this render, counted from the opening of the page |
| `commitTime` | `number`, ms | when React updated the page. All Profilers of one commit get the same value, so you can group them |

| `phase` | When |
|---|---|
| `mount` | the first time on the page |
| `update` | props, state or context changed |
| `nested-update` | a layout Effect called `setState`: one change, two renders |

## actualDuration and baseDuration

```ts
const skippedPercent = (1 - actualDuration / baseDuration) * 100;
```

| | actualDuration | baseDuration | Skipped |
|---|---|---|---|
| No memo | 80 ms | 80 ms | 0% |
| memo | 16 ms | 80 ms | 80% |

`baseDuration` does not drop when you add `memo`. It drops when the components themselves become cheaper. It is an estimate, so measure several times.

**Good to know**
- `onRender` is called in development. In a normal production build it is **never** called. Lab 10e shows the profiling build.
- You can put a Profiler inside a Profiler. The time of the inner one is also part of the outer one, so do not add them together.
- Do not show the log inside the part that you measure: each report would cause a new render, and a new report.
- With React 19.3, if the only thing that changed inside a Profiler is a component that reads a context, `onRender` may not be called. Put the Profiler around the provider.

## UI flows: what to click and what to watch

| You do | You see |
|---|---|
| **Every field**: Select the next row | `phase` update, about 16 ms of 80 |
| Change the note | `phase` nested-update |
| Remove the list, add it again | `phase` mount, actual and base are equal |
| **No memo**, then **memo**: select a few rows | the actual column drops, the base column stays |

## How to run

```bash
npm run day3 -- lab10d     # from the course root, or: cd day3-labs && npm run lab10d
npm run test:lab10d       # inside day3-labs/: exercise tests (they fail until you solve them)
npm run typecheck:lab10d
```

This lab does not need the course API.

---

## Exercise 1: Summary

**File:** `src/exercises/ex1-summary/summary.ts`

**Students do:** turn a list of renders into one row for each `id`: how many updates, the slowest render, and how much work was skipped.

**Done when:** `npm run test:lab10d -- ex1` passes.

## Exercise 2: Checkout

**File:** `src/exercises/ex2-checkout/Checkout.tsx`

**Students do:**
1. Measure two parts separately, with the ids `OrderSummary` and `PaymentForm`.
2. Remove the `nested-update`.

**Done when:** `npm run test:lab10d -- ex2` passes.

---

## Going further

- [`<Profiler>`](https://react.dev/reference/react/Profiler)
