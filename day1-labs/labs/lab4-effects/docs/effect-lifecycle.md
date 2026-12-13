# Effect lifecycle

Diagrams used on the Lab 4 slides.

## 1. Do you need an Effect?

```mermaid
flowchart TB
  Q0{"Can it be calculated from<br/>props / state during render?"} -->|Yes| R["Calculate in render<br/>(useMemo only if measured slow)"]
  Q0 -->|No| Q1{"Is it caused by a specific<br/>user interaction?"}
  Q1 -->|Yes| H["Event handler"]
  Q1 -->|No| Q2{"Must it stay in sync with<br/>something OUTSIDE React?<br/>(network, timer, DOM, subscription)"}
  Q2 -->|Yes| E["useEffect + cleanup"]
  Q2 -->|"Yes, and must be measured<br/>before paint"| LE["useLayoutEffect"]
  Q2 -->|No| RT["Rethink: maybe a key,<br/>lifted state, or a ref"]
```

## 2. One Effect, many runs

```mermaid
sequenceDiagram
  participant R as React
  participant E as Effect (deps: [query])
  R->>E: mount → setup("a")
  Note over E: subscribe / fetch "a"
  R->>E: query changes → cleanup("a")
  Note over E: unsubscribe / abort "a"
  R->>E: setup("ab")
  R->>E: unmount → cleanup("ab")
  Note over R,E: Strict Mode (dev): mount → cleanup → setup again,<br/>to prove cleanup really undoes setup
```

Each run of an Effect sees the props and state **of the render it belongs to** (a closure). That's why a cleanup always matches its own setup, and why a timer callback that reads state directly sees a stale value.

## 3. Closures and stale values

```mermaid
flowchart LR
  R1["Render 1<br/>count = 0"] --> C1["interval callback<br/>captures count = 0"]
  C1 -->|"every second:<br/>setCount(0 + 1)"| S1["count = 1 … forever"]
  R2["Fix: setCount(c => c + 1)"] --> C2["React passes the<br/>latest value"]
```

## 4. Refs: values that must not re-render

| Use a ref for | Why |
|---|---|
| A DOM node (`inputRef.current.focus()`) | Changing it shouldn't render |
| The latest handler/callback in a long-lived subscription | Read the newest version without re-subscribing |
| Timer ids, previous values, "is mounted" flags | Bookkeeping, not UI |

Never read or write `ref.current` during render; do it in effects and event handlers.
