# Advanced React — Day 1 labs

**React foundations in depth · 5 hours · React 19 + TypeScript**

All labs use one domain, **ShopOps**: an embeddable e-commerce operations widget (orders, products, tasks, customers). You learn the data model once and every example feels like a real product.

| Time | Block | Lab |
|---|---|---|
| 0:00–0:10 | Opening, setup check | – |
| 0:10–1:15 | Module 1: React alignment | [Lab 1](labs/lab1-react-alignment/README.md): Order Summary widget |
| 1:15–2:25 | Module 2: Rendering & diffing | [Lab 2](labs/lab2-rendering/README.md): Render Lab task board |
| 2:25–2:35 | Break | |
| 2:35–3:40 | Module 3: Advanced TypeScript for component APIs | [Lab 3](labs/lab3-typescript-apis/README.md): Typed data table |
| 3:40–3:50 | Break | |
| 3:50–4:50 | Module 4: Effects & reusable behavior | [Lab 4](labs/lab4-effects/README.md): Live product search |
| 4:50–5:00 | Recap + Day 2 preview | – |

### Extra labs: async rendering and data fetching

Each one has **Without** and **With** routes for the same UI, plus a **Flow** route: an animated, step-by-step diagram of what React does.

| Lab | Topic |
|---|---|
| [Lab 5](labs/lab5-race-conditions/README.md) | Product reports with filters: stale responses (random 2–5 s API) and the `isMounted` fix |
| [Lab 6](labs/lab6-suspense-lazy/README.md) | `React.lazy` per sub-route vs eager imports; `use(promise)` + `<Suspense>` vs `useEffect` fetching |
| [Lab 7](labs/lab7-deferred-value/README.md) | `useDeferredValue` with and without, on a slow search list |
| [Lab 8](labs/lab8-transitions/README.md) | `useTransition` with and without, plus a `useDeferredValue` vs `useTransition` table |

### Syllabus examples (labs 9–21)

Built from `plan/plans_examples/example-plans/01…13`. Same layout: **Without**, **With**, sometimes **Compare**, and a **Flow** page with an "About this example" card and animated diagrams.

| Lab | Plan | Topic | API |
|---|---|---|---|
| [Lab 9](labs/lab9-declarative-ui/README.md) | 01 | Declarative UI: UI as a function of state, versus hand-written DOM updates | – |
| [Lab 10](labs/lab10-render-keys-memo/README.md) | 02 | Render, keys and memo: Index keys, components declared inside components, state vs ref, and memo | – |
| [Lab 11](labs/lab11-typescript-component-apis/README.md) | 03 | TypeScript component APIs: Unions, generics, exhaustive checks and runtime validation | – |
| [Lab 12](labs/lab12-effects-refs-custom-hook/README.md) | 04 | Effects, refs and a custom hook: Cleanup, abort, useLayoutEffect, and extracting useFetch | yes |
| [Lab 13](labs/lab13-state-ownership/README.md) | 05 | State ownership: Derived state, controlled vs uncontrolled, reducer + context | – |
| [Lab 14](labs/lab14-server-state/README.md) | 06 | Server state without a cache library: One owner for loading, error, empty and data | yes |
| [Lab 15](labs/lab15-forms-and-use/README.md) | 07 | Forms, optimistic UI and use(): useActionState, useFormStatus, useOptimistic and use(promise) | yes |
| [Lab 16](labs/lab16-composition/README.md) | 08 | Composition, slots, ref as a prop: children slots, a UI package (MUI), React 19 ref prop and context shorthand | – |
| [Lab 17](labs/lab17-server-components/README.md) | 09 | Server Components (simulated): Server-rendered UI, client islands, server functions | yes |
| [Lab 18](labs/lab18-web-vitals/README.md) | 10 | Core Web Vitals: LCP, INP and CLS measured in the page with web-vitals | yes |
| [Lab 19](labs/lab19-render-performance/README.md) | 11 | memo, transitions and debounce: Keep input responsive, render less often, skip unchanged rows | – |
| [Lab 20](labs/lab20-lazy-and-boundaries/README.md) | 12 | Lazy loading and error boundaries: React.lazy, Suspense, a feature boundary, data Suspense with use() | yes |
| [Lab 21](labs/lab21-list-to-details/README.md) | 13 | List to details with React Router: Routes, Route, Link and a URL parameter | – |
| [Lab 22](labs/lab22-refs-vs-state/README.md) | – | useRef vs useState: a hidden attempts counter, and signup forms built with refs and with state (Zod) | – |

## Setup

**Prerequisites:** Node.js 20 or newer (`node -v`), npm, and port 4000 free for the course API.

This folder is one npm workspace of the course. Install once **at the course root** (`FMR_react/`):

```bash
cd ..             # the course root
npm install       # API + all days, one node_modules

# terminal 1: the course API (Node.js + Express, ../api). Leave it running all day.
npm run api       # http://localhost:4000

# terminal 2: a Day 1 lab, from the root…
npm run day1 -- lab1
# …or from this folder
cd day1-labs && npm run lab1      # opens http://localhost:5173 with "Lab 1 · React alignment"
```

Labs 1, 3, 4, 5, 6, 12, 14, 15, 17, 18 and 20 load their data from the API with real HTTP requests (visible in DevTools → Network). The others don't need it. If the API is down, those labs show a red banner telling you to start it. Details: [`../api/README.md`](../api/README.md).

## How each lab works

Every lab README follows the lecture order:

1. **What this example shows**: the concept and a diagram.
2. **Key concepts in the code**: concept → file.
3. **How to run.**
4. **Exercises**: Exercise 1 is core, and Exercise 2 is *stretch-safe* (it becomes homework if time runs out). Lab 1 also opens with a 10-minute diagnostic exercise.

Each exercise ships with **tests that fail until you solve it**. You're done when they pass.

## Commands

| Command | What it does |
|---|---|
| `npm run api` / `api:watch` | Start the lab API on port 4000 (`api:watch` restarts on server edits) |
| `npm run lab1` … `lab22` | Dev server for one lab (example + exercises, or Without / With / Flow, in the top nav) |
| `npm run test:lab1` … | Exercise tests for one lab |
| `npm run test:lab1 -- ex1` | Only the tests whose path matches `ex1` |
| `npm run test:watch` | Vitest watch mode |
| `npm run typecheck` / `typecheck:lab3` | `tsc --noEmit` (Lab 3 is graded by the compiler) |
| `npm run lint` / `lint:lab1` … | ESLint with `react-hooks` and `jsx-a11y` |
| `npm run lint:legacy` | The deliberate errors in Lab 1's legacy widget |

> The starter exercises have failing tests, type errors (Lab 3) and lint errors **on purpose**.

## Repository layout

```
../api/            the course API (Node.js + Express), shared by every day
../shared/         API client (api.ts), contracts, domain types, data, money helpers, UI kit, test setup
labs/labN-*/
  README.md        brief → concepts → how to run → exercises
  docs/            Mermaid sources of the slide diagrams
  src/example/     the complete, realistic example
  src/exercises/   starter code + tests (+ REVIEW/PREDICTIONS/EXPLANATION worksheets)
  solutions/       hidden until the instructor publishes them (see below)
```

`../api/` is a real Express API at the course root, shared by every day. By default it answers after a random 100–1200 ms (2–5 s for Lab 5's reports), so responses really arrive out of order. Aborting a `fetch` really cancels the request. The client, `shared/api.ts`, can ask for an exact delay or a failure rate per request with `configureApi(...)`. Tests run the same routes in-process, so they don't need the server.

## Solutions (instructor)

Solutions live in `labs/*/solutions/`, in the same folder structure as `src/exercises/`, with the same tests. They are **gitignored** until you publish them, so students never see them early.

```bash
npm run verify:lab1          # run lab 1's solutions against the exercise tests
npm run publish:lab1         # verify → un-ignore → commit (lab1 … lab4)
npm run publish:lab1 -- --push       # …and push
npm run publish:lab1 -- --dry-run    # show what would happen, change nothing
```

`publish:labN`:

1. runs that lab's solution tests and stops if any fail (`--no-verify` skips this),
2. removes the lab's two-line `# solutions:labN` block from `.gitignore`,
3. commits **only** `.gitignore` and that lab's `solutions/` folder (anything else you have staged stays staged and uncommitted),
4. pushes only if you pass `--push`.

Once published, the solution pages also appear in the lab's top nav under **Solutions**.
