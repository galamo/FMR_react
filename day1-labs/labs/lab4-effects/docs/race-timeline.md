# The race: overlapping requests

## Without cancellation

```mermaid
sequenceDiagram
  participant U as User
  participant C as Component
  participant S as Server
  U->>C: types "a"
  C->>S: search("a")  (slow: 1000 ms)
  U->>C: types "ada"
  C->>S: search("ada")  (fast: 100 ms)
  S-->>C: results for "ada"
  C->>U: shows "ada" ✅
  S-->>C: results for "a" (late!)
  C->>U: shows "a" ❌ while the input says "ada"
```

## With an AbortController in cleanup

```mermaid
sequenceDiagram
  participant U as User
  participant C as Component
  participant S as Server
  U->>C: types "a"
  C->>S: search("a", signal₁)
  U->>C: types "ada"
  C--xS: cleanup → abort(signal₁)
  C->>S: search("ada", signal₂)
  S-->>C: results for "ada"
  C->>U: shows "ada" ✅
  Note over C,S: "a" never resolves: it rejects with AbortError, which we ignore
```

Two ways to make the latest request win:

1. **Abort** (preferred): the network work stops, and the promise rejects with `AbortError`.
2. **Ignore**: an `ignore` / `cancelled` flag set in cleanup; the response arrives but is dropped. Use it when the API can't be aborted.

Store results **with the key they belong to** (`{ query, data }`): "loading" is then simply `stored.query !== query`, derived during render.
