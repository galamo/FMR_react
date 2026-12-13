# Lab 6 — Server state with TanStack Query

**Day 2 · Module 6 · 70 minutes** (lecture 25 · example 15 · exercises 30)

## What this example shows

An **Inventory** widget (product list, category filter, "+10" restock buttons) and a **Low-stock** widget (count and list), mounted by a host page as **two separate React roots** that share **one `QueryClient`**. Products live **only in the query cache**: both widgets read the same key, a restock updates the cache **optimistically**, **rolls back** if the server fails, and **refetches once** when it settles. Switch the host to "one client per root" and watch the widgets drift apart.

```mermaid
sequenceDiagram
  participant I as InventoryWidget
  participant C as QueryClient (shared)
  participant A as lab API
  participant L as LowStockWidget
  I->>C: mutate restock (onMutate: cancel + snapshot + optimistic set)
  C-->>L: cache changed → re-render
  C->>A: restockProduct()
  A-->>C: ok / error (onError: rollback)
  C->>A: onSettled: invalidate → refetch
  C-->>I: fresh data
  C-->>L: fresh data
```

More diagrams and tables: [`docs/query-cache-flow.md`](docs/query-cache-flow.md). The **How it runs** page animates the restock and the tenant switch.

## UI flows: what to click and what to watch

Open **DevTools → Network** and the **TanStack Devtools** (the flower button, bottom-left of the inventory root).

| You do | You see | Why |
|---|---|---|
| Open the page | skeleton rows, then the list; **one** `GET /products` although two widgets need it | same key → one cache entry, one request (dedupe) |
| **+10 Wireless Mouse** (stock 3) | both widgets update at once; the low-stock count drops; then one `POST` and one refetch | `onMutate` writes the cache; `onSettled` invalidates |
| Tick **Make the next restock fail**, restock again | the number jumps, then both widgets roll back; a red error appears | `onError` writes the snapshot back |
| Change **Category** | the old list stays dimmed until the new one arrives | `placeholderData: keepPreviousData` |
| Switch to another browser tab and back after 30 s | "Refreshing…" badge, no skeleton | stale data + `refetchOnWindowFocus` = background refetch |
| Host: **Tenant → Globex**, category **audio** | "No products in this category" | empty state ≠ error ≠ loading |
| Host: **QueryClient → one per root**, restock | the Low-stock widget stays the same | two clients = two caches |
| **Reset server data** | fresh data, new caches | `POST /api/__reset` |

## Key concepts in the code

| Concept | Where |
|---|---|
| Key factory, tenant first; `queryOptions` reused by readers and writers | `src/example/queries/products.ts` |
| Loading, error, empty and background-refresh states | `src/example/InventoryWidget.tsx` |
| `placeholderData: keepPreviousData` on a filter change | `InventoryWidget.tsx` |
| `select` to derive a slice (low stock only) | `src/example/LowStockWidget.tsx` |
| Optimistic update across all lists (`setQueriesData`), rollback, invalidate | `src/example/useRestock.ts` |
| Intentional defaults: `staleTime`, `gcTime`, no retry on 4xx, `refetchOnWindowFocus` | `src/example/queryClient.ts` |
| Cancellation: `queryFn: ({ signal }) => …` | `queries/products.ts` |
| Two roots, one `QueryClient`; the host passes props by calling `root.render()` again | `src/example/SharedClientDemo.tsx` |
| One-shot failures for demos and tests (`failNext`) | `@shared/api` |

## How to run

```bash
npm run api              # terminal 1 (course root): the course API
npm run day2 -- lab6     # terminal 2 (course root), or: cd day2-labs && npm run lab6
npm run test:lab6        # inside day2-labs/: exercise tests (they fail until you solve them)
npm run lint:lab6        # includes the TanStack Query lint rules (exhaustive query keys)
```

> The tests don't need the API: they run the same routes in-process.

---

## Exercise 1 — One widget updates another (15 min)

**Problem:** `src/exercises/ex1-cross-widget-update/` has two widgets:
- `OrderStatusWidget` copies the query data into `useState` with an Effect, edits the copy and calls the API. Nobody tells the cache.
- `OrderCountsWidget` uses a different key, so its counts never change.

**Students do:**
1. Fill in `orderQueries.ts`: key `['tenant', tenantId, 'orders']`, and `queryFn` with the `signal`. Use `useQuery(orderQueries.list(tenantId))` in **both** widgets.
2. Delete the `useState` copy and the Effect. Render straight from the query.
3. Write `useUpdateOrderStatus`:
   - `onMutate`: cancel, snapshot, set the new status;
   - `onError`: roll back;
   - `onSettled`: invalidate.
4. Show "Could not update `<id>`" in `role="alert"` when the save fails.

**Done when:** `npm run test:lab6 -- ex1` passes. The tests check:
- the key is tenant-first;
- the counts widget updates **before** the 400 ms PATCH answers;
- with `failNext('PATCH /orders/:id')`, both widgets roll back and an alert shows;
- after success the list is fetched exactly twice in total (load + one refetch);
- `OrderStatusWidget.tsx` has no `useState` or `useEffect`.

## Exercise 2 — Scope by tenant (15 min, stretch-safe)

**Problem:** `src/exercises/ex2-tenant-scoping/queries.ts` uses the key `['orders']` for every tenant. Switching to Globex shows Acme's orders under the Globex heading. After sign-out, Acme's data is still in the cache, and an Acme request that is still loading is never cancelled.

**Students do:**
1. Put the tenant first in the key: `['tenant', tenantId, 'orders']`.
2. Set `staleTime` and `gcTime` for the list, and explain the choice in one comment.
3. On sign-out, call `queryClient.removeQueries({ queryKey: ['tenant', tenantId] })`.
4. Pass `signal` to the API so a tenant switch cancels the old request.

**Done when:** `npm run test:lab6 -- ex2` passes. The tests check:
- the key and both cache options;
- no Acme order is ever rendered under the Globex heading, not even for one frame;
- switching while Acme is loading counts one `aborted` request in `getApiStats()`;
- after sign-out, `findAll({ queryKey: ['tenant', 'acme'] })` is empty.

---

## Going further

- TanStack Query: [Query keys](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys) · [Query options](https://tanstack.com/query/latest/docs/framework/react/guides/query-options) · [Important defaults](https://tanstack.com/query/latest/docs/framework/react/guides/important-defaults)
- [Optimistic updates](https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates) · [Query invalidation](https://tanstack.com/query/latest/docs/framework/react/guides/query-invalidation) · [Query cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation)
- [Paginated / lagged queries (`placeholderData`)](https://tanstack.com/query/latest/docs/framework/react/guides/paginated-queries)
- Warm-up demo with a hand-written cache, without exercises: Day 1, Lab 14 (`npm run day1 -- lab14`)
