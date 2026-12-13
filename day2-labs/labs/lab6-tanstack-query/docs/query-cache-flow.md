# The query cache: one owner for server data

## Keys

```ts
productKeys.all('acme')            // ['tenant', 'acme', 'products']
productKeys.list('acme', 'audio')  // ['tenant', 'acme', 'products', { category: 'audio' }]
```

Keys go from general to specific. Every filter is part of the key, and the tenant comes first, so one prefix matches everything that belongs to a tenant:

| Call | Matches |
|---|---|
| `invalidateQueries({ queryKey: ['tenant', 'acme', 'products'] })` | every Acme product list (all categories) |
| `removeQueries({ queryKey: ['tenant', 'acme'] })` | everything cached for Acme (sign-out) |

## Query states

```mermaid
stateDiagram-v2
  [*] --> pending: first mount, nothing cached
  pending --> success: data
  pending --> error: failed (after retries)
  success --> fetching: stale + mount / focus / invalidate
  fetching --> success: fresh data (old data shown meanwhile)
  error --> pending: refetch()
```

| Flag | Meaning | UI in `InventoryWidget` |
|---|---|---|
| `isPending` | no data yet | skeleton rows |
| `isError` | failed, no data | message + Retry |
| `data.length === 0` | loaded, nothing there | empty state |
| `isFetching && !isPending` | background refresh | "Refreshing…" badge |
| `isPlaceholderData` | showing the previous key's data (`keepPreviousData`) | list dimmed |

## Config: every default is a decision

| Option | Here | Why |
|---|---|---|
| `staleTime` | 10 s (client), 30 s (product list) | a second widget mounting reads the cache, no extra request |
| `gcTime` | 5 min | coming back to a screen is instant |
| `retry` | 2, never on 4xx | asking again won't fix a bad request |
| `refetchOnWindowFocus` | `true` | stale data refreshes when you come back to the tab |
| `signal` in `queryFn` | always | unused queries (key changed, unmounted) abort their HTTP request |

## Optimistic mutation

```mermaid
sequenceDiagram
  participant I as InventoryWidget (root 1)
  participant C as QueryClient (shared)
  participant A as lab API
  participant L as LowStockWidget (root 2)
  I->>C: mutate({ sku, quantity })
  Note over C: onMutate: cancelQueries · snapshot · setQueriesData
  C-->>L: cache changed → re-render
  C->>A: POST /api/t/acme/products/:sku/restock
  alt error
    A-->>C: 500
    Note over C: onError: write the snapshot back
    C-->>I: rolled back
    C-->>L: rolled back
  else ok
    A-->>C: 200
  end
  Note over C: onSettled: invalidateQueries(['tenant','acme','products'])
  C->>A: GET /api/t/acme/products (once)
  C-->>I: server truth
  C-->>L: server truth
```

## Who owns the QueryClient?

| Setup | Cache | How widgets stay in sync |
|---|---|---|
| One root, one provider | one | automatically |
| Two roots, **same instance** passed to both providers | one | automatically (this lab) |
| Two roots, a client each | two | they don't: you must invalidate both |
| iframe | separate JS realm, always separate | `postMessage` / `BroadcastChannel` → `invalidateQueries` on the other side |
