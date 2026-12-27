# Lab 9d: Server Components, Server Functions and hydration

**Day 3 · Module 9**

| | Runs in | Can use | Sent to the browser |
|---|---|---|---|
| **Server Component** (the default) | server | `async`, database, secrets | its **result** |
| **Client Component** (`'use client'`) | server for the first HTML, then browser | state, Effects, `onClick` | its **code** |
| **Server Function** (`'use server'`) | server | database, secrets | a **reference** the browser can call |

**Hydration** is the step that connects React to HTML the server already sent.

## What this example shows

One orders page, first with a `fetch` in an Effect, then as an `async` Server Component. A note form that calls the server like a function. And two hydration problems you can see: a page that is visible but not yet interactive, and a mismatch.

```mermaid
sequenceDiagram
  participant B as Browser
  participant S as Server
  B->>S: open the page
  S->>S: run Server Components (read the database)
  S-->>B: HTML: visible at once
  S-->>B: RSC payload + code of the Client Components
  B->>B: hydrate: now interactive
  B->>S: call a Server Function
  S-->>B: result + updated UI
```

This lab has **its own small server**, in `src/framework/`. In a real project, Next.js or React Router does that part.

## UI flows: what to click and what to watch

| You do | You see | Why |
|---|---|---|
| **Client fetch**: reload | "Loading orders…", then the list | HTML, then JavaScript, then a request |
| View page source, search for a customer | not found | the HTML has only the loading text |
| **Server Component**: do the same | the list is there at once, and in the source | the server waited for the data |
| Type in **Customer** | the list filters | `OrderFilter` is a Client Component |
| **Show the RSC payload** | plain tags with the data, and a reference to `OrderFilter` | the browser gets the result, not the component's code |
| **Server Function**: send an empty note, then a real one | an error, then the updated list. One POST each | the server checks the input and sends the new UI |
| **Hydration**: load it 4 seconds late and click **Like** | nothing happens, until React hydrates | visible is not the same as interactive |
| **Use the broken clock** | React reports a mismatch | the server and the browser printed different times |

## Key concepts in the code

| Concept | Where |
|---|---|
| Fetch in an Effect | `src/client/ClientOrders.tsx` |
| `async` Server Components | `src/pages/pages.tsx` |
| Keeping code on the server: `import 'server-only'` | `src/server/ordersDb.ts` |
| A Server Function that checks its input | `src/server/actions.ts` |
| Passing server-rendered rows to a Client Component | `ServerOrdersPage`, `src/client/OrderFilter.tsx` |
| A mismatch, and `use(browser())` | `src/client/HydrationDemos.tsx` |
| What a framework does | `src/framework/` |

**Remember**
- A file with `'use client'` also brings **everything it imports** to the browser.
- Every prop of a Client Component is sent to the browser. Pass only what it needs.
- A Server Function is a public endpoint. Check the user and the input, every time.

## How to run

```bash
npm run api              # terminal 1 (course root): the course API
npm run day3 -- lab9d     # terminal 2 (course root), or: cd day3-labs && npm run lab9d
npm run test:lab9d       # inside day3-labs/: exercise tests (they fail until you solve them)
npm run typecheck:lab9d
```

> Only the **Client fetch** page needs the course API. The other pages use this lab's own server.
> The notes and the stock are kept in memory. Restart the lab to reset them.

---

## Exercise 1: Which feature is safe where?

**Problem:** the team wants to use every new feature everywhere. `src/exercises/ex1-host-compatibility/hosts.ts` describes four real situations: a new app, an embedded widget in a partner's page, a storefront with server HTML, and an old back office.

**Students do:**
1. Write `classify(feature, host)` in `classify.ts`. It answers `'use'`, `'use with fallback'` or `'avoid'`. The facts are in the comment.
2. Explain the answers in `COMPATIBILITY.md`, and add one host from your own product.

**Done when:** `npm run test:lab9d -- ex1` passes. The tests check:
- all five features for the four hosts;
- one old browser is enough to need the fallback, and 18.10 is newer than 18.2.

## Exercise 2: Move the client boundary

**Problem:** `src/exercises/ex2-move-the-boundary/ProductPage.tsx` starts with `'use client'`, so the browser downloads `productsDb.ts`, with what we pay our suppliers. `reserve` also accepts any quantity.

**Students do:**
1. Make `ProductPage` an `async` Server Component, with no state and no Effect.
2. Move the quantity and the button to `ReserveForm.tsx`, a Client Component.
3. Make `actions.ts` a Server Function file, and refuse a quantity that is not a whole number from 1 to the stock.
4. Check in DevTools that `supplierCostCents` is no longer in any file the browser gets.

**Done when:** `npm run test:lab9d -- ex2` passes. The tests check:
- each file runs in the right place;
- the page is ready with its data when it resolves, and Reserve works;
- `reserve` refuses 0, -5, 1.5, `NaN`, too many, and text.

---

## Going further

- React docs: [Server Components](https://react.dev/reference/rsc/server-components) · [Server Functions](https://react.dev/reference/rsc/server-functions) · [`'use client'`](https://react.dev/reference/rsc/use-client) · [`hydrateRoot`](https://react.dev/reference/react-dom/client/hydrateRoot)
- The plugin this lab uses: [`@vitejs/plugin-rsc`](https://github.com/vitejs/vite-plugin-react/tree/main/packages/plugin-rsc)
