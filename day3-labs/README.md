# Advanced React — Day 3 labs

**Modern React, performance and lazy loading · 5 hours · React 19 + TypeScript**

Same domain as Days 1–2, **ShopOps**. This folder is the Day 3 workspace: Vite, Vitest, ESLint, the course API proxy, and the harness. Labs live in `labs/`.

| Lab | Run | Topic |
|---|---|---|
| [`lab9a`](labs/lab9a-activity/README.md) | `npm run lab9a` | `Activity`: hide part of the UI and keep its state |
| [`lab9b`](labs/lab9b-use-effect-event/README.md) | `npm run lab9b` | `useEffectEvent`: read the latest value without restarting the Effect |
| [`lab9c`](labs/lab9c-view-transition/README.md) | `npm run lab9c` | `ViewTransition` and `addTransitionType`, with fallback and reduced motion |
| [`lab9d`](labs/lab9d-server-components/README.md) | `npm run lab9d` | Server Components, Server Functions and hydration, on a real server |
| [`lab10a`](labs/lab10a-core-web-vitals/README.md) | `npm run lab10a` | Core Web Vitals: LCP, INP and CLS, and the fields that explain them |
| [`lab10b`](labs/lab10b-field-and-lab/README.md) | `npm run lab10b` | Field and lab data: Lighthouse, web-vitals and p75 |
| [`lab10c`](labs/lab10c-devtools-profiler/README.md) | `npm run lab10c` | React DevTools Profiler: commits, flamegraph, ranked, why it rendered |
| [`lab10d`](labs/lab10d-profiler-component/README.md) | `npm run lab10d` | The `<Profiler>` component: the six values of `onRender` |
| [`lab10e`](labs/lab10e-performance-monitor/README.md) | `npm run lab10e` | `PerformanceMonitor` and the `withProfiler` higher-order component |
| [`lab10f`](labs/lab10f-performance-tracks/README.md) | `npm run lab10f` | React Performance Tracks: Scheduler and Components |
| [`lab10g`](labs/lab10g-find-the-bottleneck/README.md) | `npm run lab10g` | Long tasks, waterfalls, heavy bundles, excess renders, and which tool to open |
| [`lab10h`](labs/lab10h-measure-again/README.md) | `npm run lab10h` | Practice: baseline, one change, measure again (10,000 users) |
| [`lab_redux`](labs/lab_redux/README.md) | `npm run lab_redux` | Redux Toolkit: a shop with a cart, slices and a thunk |
| [`lab_testing`](labs/lab_testing/README.md) | `npm run lab_testing` | Testing: static, unit, integration and e2e tests of a user management app |

## Setup

**Prerequisites:** Node.js 20 or newer (`node -v`), npm, and port 4000 free for the course API.

This folder is one npm workspace of the course. Install once **at the course root** (`FMR_react/`):

```bash
cd ..                    # the course root
npm install              # API + all days, one node_modules

# terminal 1: the course API (Node.js + Express, ../api). Leave it running all day.
npm run api              # http://localhost:4000

# terminal 2: the Day 3 harness, from the root…
npm run day3 -- harness
# …or from this folder
cd day3-labs && npm run harness
```

The harness calls `/api/health` through the Vite proxy (DevTools → Network). If the API is down, it shows a red banner. Details: [`../api/README.md`](../api/README.md).

## Commands (inside `day3-labs/`)

| Command | What it does |
|---|---|
| `npm run api` / `api:watch` | Start the course API (forwards to the root) |
| `npm run harness` | Embedding harness (host page for later labs) |
| `npm run harness:build` / `harness:preview` | Production harness, for measuring |
| `npm run test` / `test:watch` | Vitest |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint with `react-hooks` and `jsx-a11y` |
| `npm run lab9a` … `lab9d` | One Module 9 lab. Also `test:lab9a`, `typecheck:lab9a`, `lint:lab9a` |
| `npm run lab10a` … `lab10h` | One Module 10 lab. Also `test:lab10a`, `typecheck:lab10a`, `lint:lab10a` |
| `npm run lab10h:compiler` | Lab 10h with React Compiler |
| `npm run lab10e:build:profiling` | Lab 10e: a production build where `<Profiler>` works |
| `npm run lab10g:analyze` | Lab 10g: a map of the JavaScript files |
| `npm run verify:lab9a` | Instructor: run the tests against the solutions |
| `npm run publish:lab9a` | Instructor: verify, un-ignore and commit that lab's solutions |
| `npm run test:lab_testing` / `coverage:lab_testing` | Testing lab: unit and integration tests, and the coverage report |
| `npm run e2e:install` | Once: download Chromium for Playwright |
| `npm run e2e:lab_testing` / `e2e:lab_testing:show` | Testing lab: e2e tests without a window, or in a window you can watch |

## Repository layout

```
../api/            the course API (Node.js + Express), shared by every day
../shared/         API client (api.ts), contracts, types, data, UI kit, tokens.css, test setup
harness/           fake host page
labs/              lab folders
scripts/publish-solutions.mjs
scripts/check-bundle-budget.mjs
```
