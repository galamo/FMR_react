# Advanced React — Day 2 labs

**State, server data, forms and composition · 5 hours · React 19 + TypeScript + TanStack Query**

Same domain as Day 1, **ShopOps** (orders, products, customers, notes), now with **two tenants** (Acme Corp and Globex), **writes** (PATCH/POST with server validation), and widgets mounted as **separate React roots** inside one host page, the way an embeddable product really ships.

| Time | Block | Lab |
|---|---|---|
| 0:00–0:10 | Opening, Day 1 recap, setup check | – |
| 0:10–1:15 | Module 5: State ownership and boundaries | [Lab 5](labs/lab5-state-ownership/README.md): Orders Desk, two roots and one host store |
| 1:15–2:25 | Module 6: Server state with TanStack Query | [Lab 6](labs/lab6-tanstack-query/README.md): Inventory + Low-stock widgets, one `QueryClient` |
| 2:25–2:35 | Break | |
| 2:35–3:40 | Module 7: Forms and async interactions | [Lab 7](labs/lab7-forms-actions/README.md): Customer editor with Actions and optimistic notes |
| 3:40–3:50 | Break | |
| 3:50–4:50 | Module 8: Composition and component contracts | [Lab 8](labs/lab8-composition/README.md): ShopOps panel kit, consumed by another team |
| 4:50–5:00 | Recap + Day 3 preview | – |

Buffer rule: if a module runs over, its Exercise 2 becomes homework (every Exercise 2 is stretch-safe).

## The scheduled labs at a glance

| Lab | Example | Exercise 1 | Exercise 2 (stretch) |
|---|---|---|---|
| [5 · State ownership](labs/lab5-state-ownership/README.md) | Filters in the URL, selection in a reducer, Context identity with render counters, two roots sharing a host store | Fix a panel that syncs state with Effects (URL state, prune in the handler) | Build the host store with `useSyncExternalStore` for two roots |
| [6 · TanStack Query](labs/lab6-tanstack-query/README.md) | Two roots, one `QueryClient`, optimistic restock with rollback, `keepPreviousData`, `select` | Replace a `useState` copy with a cache-owned optimistic mutation | Tenant-first keys, cancel on switch, `removeQueries` on sign-out |
| [7 · Forms and Actions](labs/lab7-forms-actions/README.md) | `<form action>` + `useActionState` + `useFormStatus`, 422 field errors, `use()` + Suspense, `useOptimistic` notes, three ways to write | An accessible product form with an Action | Optimistic notes that disappear cleanly on failure |
| [8 · Composition](labs/lab8-composition/README.md) | Compound `Panel`, controlled/uncontrolled `Disclosure`, `SearchField` handle, public entry + peer deps, a consumer in its own root | From 12 config props to slots + accessible toggle | Package the kit (exports, peer deps, handle) and consume it |

Labs 5–8 also have a **How it runs** page with animated, step-by-step flows and a **UI flows: what to click and what to watch** table in each README.

**Bonus demo — [Lab 9 · React `use()` with an insurance API](labs/lab9-use-hook/README.md):** Start a real HTTP request before the details component renders. Try preloading, a configurable server delay, a Suspense spinner, and error recovery. Run it with `npm run day2 -- lab9` from the course root.

**Bonus demo — [Lab 10 · From prop drilling to `useContext`](labs/lab10-use-context/README.md):** Compare the same order filter with and without a context provider. Follow the prop hops, the wrapper, and a state update started by a deep child on the **Flow** page. Run it with `npm run day2 -- lab10` from the course root; no API is needed.

## Setup

**Prerequisites:** Node.js 20 or newer (`node -v`), npm, and port 4000 free for the course API.

This folder is one npm workspace of the course. Install once **at the course root** (`FMR_react/`):

```bash
cd ..                    # the course root
npm install              # API + all days, one node_modules

# terminal 1: the course API (Node.js + Express, ../api). Leave it running all day.
npm run api              # http://localhost:4000

# terminal 2: a Day 2 lab, from the root…
npm run day2 -- lab5
# …or from this folder
cd day2-labs && npm run lab5      # opens http://localhost:5173 with "Lab 5 · State ownership"
```

Labs 5–9 call the API with real HTTP requests (DevTools → Network). Day 2 adds tenant-scoped reads, writes with 422 validation errors, order notes, and `POST /api/__reset` (the **Reset data** buttons). Labs 5–8 show a banner if the API is down; Lab 9 demonstrates the error in its own Error Boundary. Details: [`../api/README.md`](../api/README.md).

## How each lab works

The scheduled lab READMEs follow the lecture order:

1. **What this example shows**: the concept and a diagram.
2. **UI flows**: what to click, what you should see, and why.
3. **Key concepts in the code**: concept → file.
4. **How to run.**
5. **Exercises**: Exercise 1 is core; Exercise 2 is *stretch-safe*.

Each exercise ships with **tests that fail until you solve it**. You're done when they pass. Lab 8 is also graded by the compiler (`*.type-test.tsx`) and by ESLint (no deep imports).

## Commands (inside `day2-labs/`)

| Command | What it does |
|---|---|
| `npm run api` / `api:watch` | Start the course API (forwards to the root) |
| `npm run lab5` … `lab8` | Dev server for one lab (Example / Flow / Exercises / Solutions in the top nav) |
| `npm run lab9` | Bonus demo: `use()` and Suspense with a delayed insurance API |
| `npm run lab10` | Bonus demo: compare prop drilling with `useContext` |
| `npm run test:lab5` … `test:lab8` | Exercise tests for one lab |
| `npm run test:lab9` | Verify pending, fulfilled, and rejected promises, plus API response delays |
| `npm run test:lab10` | Verify the filter, tenant changes, provider isolation, and Flow steps |
| `npm run test:lab6 -- ex2` | Only the tests whose path matches `ex2` |
| `npm run test:watch` | Vitest watch mode |
| `npm run typecheck` / `typecheck:lab8` | `tsc --noEmit` |
| `npm run lint` / `lint:lab6` … | ESLint with `react-hooks`, `jsx-a11y`, TanStack Query rules, and Lab 8's no-deep-imports rule |

> The starter exercises have failing tests, and some have type or lint errors, **on purpose**.

## Repository layout

```
../api/            the course API (Node.js + Express), shared by every day; db.ts = Day 2 mutable data
../shared/         API client (api.ts), contracts (contracts/day2.ts), types, data, UI kit, tokens.css, test setup
labs/labN-*/
  README.md        brief → UI flows → concepts → how to run → exercises
  docs/            Mermaid diagrams and tables
  src/example/     the complete, realistic example
  src/exercises/   starter code + tests (+ OWNERSHIP / CONTRACT / CONSUMING worksheets)
  src/FlowPage.tsx the animated "How it runs" page
  solutions/       hidden until the instructor publishes them (see below)
scripts/publish-solutions.mjs
```

Tests run the same API routes **in-process** (`../shared/testing/setup.ts` replaces `fetch`), with a fresh database per test. They don't need the server. To make a request fail on purpose, call `failNext('PATCH /orders/:id')` from `@shared/api`. The labs' "Make the next … fail" checkboxes do the same.

## Solutions (instructor)

Solutions live in `labs/*/solutions/`, in the same folder structure as `src/exercises/`, with the same tests. They are **gitignored** until you publish them.

```bash
npm run verify               # every Day 2 solution must pass
npm run verify:lab5          # one lab
npm run publish:lab5         # verify → un-ignore → commit (lab5 … lab8)
npm run publish:lab5 -- --push       # …and push
npm run publish:lab5 -- --dry-run    # show what would happen, change nothing
```

`publish:labN`:

1. runs that lab's solution tests and stops if any fail (`--no-verify` skips this),
2. removes the lab's `# solutions:labN` block from `day2-labs/.gitignore`,
3. commits **only** that `.gitignore` and the lab's `solutions/` folder,
4. pushes only if you pass `--push`.

Once published, the solution pages also appear in the lab's top nav under **Solutions**.
