# The update pipeline

Diagrams used on the Lab 2 slides.

## 1. From setState to pixels

```mermaid
flowchart LR
  T["Trigger<br/>setState / new props / context"] --> S["Schedule<br/>update gets a priority (lane)"]
  S --> R["Render phase<br/>call components, build new tree<br/><i>pure · interruptible · may be repeated</i>"]
  R --> D["Reconcile<br/>diff old vs new by type, position, key"]
  D --> C["Commit phase<br/>apply DOM mutations<br/><i>synchronous · all at once</i>"]
  C --> LE["useLayoutEffect<br/>DOM ready, not painted"]
  LE --> P["Browser paint"]
  P --> E["useEffect<br/>after paint"]
```

| Phase | Can React pause or throw it away? | What you may do there |
|---|---|---|
| Render | Yes (concurrent rendering, Strict Mode runs it twice) | Calculate. Nothing else: no mutations, no subscriptions, no requests |
| Commit | No: atomic, the user never sees half a tree | (React does the DOM work) |
| Layout effect | No, it blocks paint | Measure the DOM, sync position before paint |
| Effect | Runs after paint | Sync with external systems: subscriptions, requests, timers |

## 2. Fiber: units of work

```mermaid
flowchart TB
  subgraph "Render (work loop, can yield to the browser)"
    A["App fiber"] --> B["TaskBoard fiber"]
    B --> C1["Column fiber"]
    B --> C2["Column fiber"]
    C1 --> R1["TaskRow fiber"]
    C1 --> R2["TaskRow fiber"]
  end
  R2 -. "each fiber = one unit of work;<br/>React can stop between units<br/>if something more urgent arrives" .-> Y((yield))
  subgraph "Commit (never interrupted)"
    M["Apply all DOM changes in one go"]
  end
  A ==> M
```

- A **fiber** is React's record for one component instance: type, key, props, state (hooks), and links to parent/child/sibling.
- Updates have **priorities**: a click is urgent; a transition (`startTransition`, Day 3) can be interrupted.
- React keeps two trees: *current* (on screen) and *work-in-progress*. Commit swaps them.

## 3. Reuse or remount?

```mermaid
flowchart TB
  Q1{"Same element type<br/>at the same position?"} -->|No| RM["Remount<br/>destroy old DOM + state,<br/>create new"]
  Q1 -->|Yes| Q2{"Same key?<br/>(or no key on both)"}
  Q2 -->|No| RM
  Q2 -->|Yes| RU["Reuse<br/>keep DOM + state,<br/>update props"]
```

- **Type:** `<div>` → `<section>`, or `ComponentA` → `ComponentB`: remount the whole subtree.
- **Position:** a different place among the parent's children = a different instance. `{cond && <X/>}` keeps a slot even when `false`.
- **Key:** among siblings, the key replaces position as identity. Changing a key on purpose = "reset this component".

## 4. Batching

```mermaid
sequenceDiagram
  participant H as Event handler
  participant R as React
  H->>R: setA(1)
  H->>R: setB(1)
  H->>R: setC(1)
  Note over R: queued, not rendered yet
  H-->>R: handler returns
  R->>R: ONE render + ONE commit
```

Since React 18 this applies in timeouts, promises and native handlers too. `flushSync` forces an immediate render.
