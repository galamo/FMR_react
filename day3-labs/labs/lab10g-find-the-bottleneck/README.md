# Lab 10g: Find the bottleneck

**Day 3 · Module 10**

“It is slow” can have many reasons. Each one looks different in the tools, and has a different fix.

| Reason | Where you see it | The sign | The fix |
|---|---|---|---|
| Long task | Performance | a block over 50 ms, with a red corner | small pieces, `yieldToMain()` |
| Request waterfall | Network | a staircase | start the requests together |
| Layout shift | Performance, Layout shifts | the page jumps | keep the space (Lab 10a) |
| Heavy bundle | Bundle analyzer, Coverage | a big box for something few users open | `import()` (Module 12) |
| Excess renders | React Profiler | a component that renders for nothing | move the state down, then `memo` |

## Which tool first?

| The problem | Open first |
|---|---|
| Typing or clicking feels slow, too many renders | React Profiler, then Performance |
| Is `memo`, `useMemo` or React Compiler helping? | React Profiler, or `<Profiler>` |
| The page opens slowly | Lighthouse, Network |
| Too much JavaScript | Bundle analyzer, Coverage |
| Is `import()` working? | Network |
| Slow API | Network, Timing |
| `useTransition`, `Suspense` | React Performance Tracks |
| The page gets slower and slower | Memory |

## What React Compiler can and cannot fix

| Problem | Can the Compiler help? |
|---|---|
| Renders for nothing, new functions, repeated calculations with the same input | yes |
| 10,000 elements on the page | a little: the first render and the layout stay slow |
| A slow algorithm with a new input each time | no |
| Slow API, waterfall, heavy bundle, layout shift | no |

So you still need to measure, also with the Compiler. Lab 10h compares both.

## UI flows: what to click and what to watch

| You do | You see |
|---|---|
| **Long task**: check the orders | one long task of about 500 ms, the dot stops |
| **Short tasks**: the same | no long tasks, the dot keeps moving |
| **Waterfall**, then **Together** | about 2300 ms, then about 800 ms, for the same three requests |
| **Together**, then the button **Promise.allSettled** | one of four requests fails, the page still shows the other three (partial data) |
| **Heavy bundle**, then **Lazy file**, with the Network tab open | only the second one downloads a file when you press the button |
| **Excess renders**, then **Local state**: type a note | a commit for each letter, then none |

## How to run

```bash
npm run day3 -- lab10g     # from the course root, or: cd day3-labs && npm run lab10g
npm run test:lab10g       # inside day3-labs/: exercise tests (they fail until you solve them)
npm run typecheck:lab10g
npm run lab10g:analyze       # builds the lab and opens a map of its JavaScript
```

The two Waterfall pages need the course API: `npm run api` in another terminal.

---

## Exercise 1: Request waterfall

**File:** `src/exercises/ex1-request-waterfall/loadOrderPage.ts`

**Problem:** four requests, one after the other. Only one of them needs the answer of another one.

**Students do:** start everything as early as possible. Two steps are enough.

**Done when:** `npm run test:lab10g -- ex1` passes. The demo page draws the waterfall.

## Exercise 2: Long task

**File:** `src/exercises/ex2-long-task/processInChunks.ts`

**Students do:** work until a time budget is used up, pause, and go on.

**Done when:** `npm run test:lab10g -- ex2` passes, and the dot on the demo page keeps moving.

---

## Going further

- [Optimize long tasks](https://web.dev/articles/optimize-long-tasks)
- [React Compiler](https://react.dev/learn/react-compiler)
