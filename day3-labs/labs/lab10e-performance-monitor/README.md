# Lab 10e: PerformanceMonitor and withProfiler

**Day 3 · Module 10**

Nobody reads six numbers for every render. A small wrapper can stay silent, and speak only when a render is slow.

| Version | What it is |
|---|---|
| Copied callbacks | the same `onRender`, written again for each part |
| `PerformanceMonitor` | a component: `<PerformanceMonitor id="Users" threshold={30}>` |
| `withProfiler` | a higher-order component (HOC): `const Users = withProfiler(UsersTable)` |

A **higher-order component** is a function that takes a component and returns a new one. React's own `Profiler` is a normal component. `withProfiler` is our HOC around it.

## Every option

| Option | Default | Meaning |
|---|---|---|
| `id` | the name of the function (HOC only) | the name in the report. Write it out for production: a build makes function names shorter |
| `threshold` | `16` | report renders longer than this, in ms. 16 is about one frame at 60 Hz, and the browser needs part of it too |
| `onSlow` | `console.warn` | what to do with a slow render, for example send it to your monitoring service |

## Which one do I choose?

| | `PerformanceMonitor` | `withProfiler` |
|---|---|---|
| You write it | around the place where it is used | once, next to the component |
| It measures | one place, also several components together | every place that uses the component |
| Good for | most cases | a shared component library |

**Two rules for the HOC**
- Call it once, **outside** of any component. Inside a render it creates a new component type every time, and the state is lost.
- Pass all the props on. In React 19 `ref` is a normal prop, so it is passed on too.

## In production

| Build | Command | Is `onRender` called? |
|---|---|---|
| Development | `npm run lab10e` | yes |
| Production | `npm run lab10e:build && npm run lab10e:preview` | no |
| Profiling | `npm run lab10e:build:profiling && npm run lab10e:preview` | yes, with a small cost |

The profiling build only replaces one import (`day3-labs/vite.config.ts`):

```ts
alias: { 'react-dom/client': 'react-dom/profiling' }
```

Open the page **In production** in each build.

## UI flows: what to click and what to watch

| You do | You see |
|---|---|
| **PerformanceMonitor**: press Users twice | every second render takes 40 ms and is reported |
| Press Chart | 25 ms, silent: its limit is 30 |
| **withProfiler**: React DevTools, Components | the name `withProfiler(UsersTable)` |
| **Copied callbacks**: read the code | one of the three limits is a typing mistake |

## How to run

```bash
npm run day3 -- lab10e     # from the course root, or: cd day3-labs && npm run lab10e
npm run test:lab10e       # inside day3-labs/: exercise tests (they fail until you solve them)
npm run typecheck:lab10e
```

This lab does not need the course API.

---

## Exercise 1: Render budget

**File:** `src/exercises/ex1-render-budget/RenderBudget.tsx`

**Problem:** one slow render is not a problem. Many are.

**Students do:** count the slow updates (not the mount), and report once, when there are too many. The counting must not cause renders.

**Done when:** `npm run test:lab10e -- ex1` passes.

## Exercise 2: Write withProfiler

**File:** `src/exercises/ex2-with-profiler/withProfiler.tsx`

**Students do:** return a measured component with the same props, a good `id`, and the `displayName` `withProfiler(Name)`.

**Done when:** `npm run test:lab10e -- ex2` passes, and `npm run typecheck:lab10e` too.

---

## Going further

- [`<Profiler>`](https://react.dev/reference/react/Profiler)
- [Using profiling builds](https://react.dev/reference/dev-tools/react-performance-tracks#using-profiling-builds)
