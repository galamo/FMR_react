# Host boundaries: one tree, separate roots, or an iframe

```mermaid
flowchart TB
  subgraph Same["Same React tree"]
    P[Provider] --> A1[Widget A]
    P --> B1[Widget B]
  end
  subgraph Roots["Separate roots, same page"]
    S[(host store)] -->|useSyncExternalStore| A2["createRoot #1"]
    S -->|useSyncExternalStore| B2["createRoot #2"]
  end
  subgraph Frame["iframe"]
    H[host page] -- "postMessage({ type: 'user-changed' })" --> I[widget in iframe]
    I -- "postMessage({ type: 'request-user-switch' })" --> H
  end
```

| | Same tree | Separate roots | iframe |
|---|---|---|---|
| Common React parent | ✅ | ❌ | ❌ |
| Share memory (same JS objects) | ✅ | ✅ | ❌ |
| How to share state | lift state / Context | external store + `useSyncExternalStore` | `postMessage` contract (check `event.origin`) |
| CSS isolation | ❌ | ❌ | ✅ |
| One QueryClient for both (Lab 6) | ✅ | ✅ pass the same instance | ❌ coordinate (e.g. `BroadcastChannel` → `invalidateQueries`) |

## The host contract

```ts
interface HostStore<T> {
  get(): T;                                   // current snapshot (must be stable between changes)
  set(next: T): void;                         // owner-approved change; skips identical values
  subscribe(listener: () => void): () => void; // returns unsubscribe
}

// iframe version of the same contract
type HostMessage =
  | { type: 'user-changed'; user: HostUser }
  | { type: 'request-user-switch'; userId: string };
```

`useSyncExternalStore(store.subscribe, () => selector(store.get()))` reads it. The selector must return a primitive or an object that already lives in the store: building a new object in the selector makes every check look like a change.
