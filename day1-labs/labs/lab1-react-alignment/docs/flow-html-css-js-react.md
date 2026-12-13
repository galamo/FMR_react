# From files to pixels: where React fits

The diagrams used on the Lab 1 slides. They render on GitHub and in VS Code (Markdown Preview Mermaid Support).

## 1. The browser pipeline (no React)

```mermaid
flowchart LR
  HTML[HTML] --> DOM[DOM tree]
  CSS[CSS] --> CSSOM[CSSOM]
  JS[JavaScript] -->|reads / mutates| DOM
  DOM --> RT[Render tree]
  CSSOM --> RT
  RT --> L[Layout<br/>sizes &amp; positions]
  L --> P[Paint]
  P --> C[Composite<br/>pixels on screen]
```

Imperative JavaScript changes the DOM directly (`el.textContent = …`, `el.classList.add(…)`), and every change can trigger layout and paint again.

## 2. Where React plugs in

```mermaid
flowchart LR
  TSX["TSX<br/>&lt;OrderSummary lines={…} /&gt;"] -->|compiled by Vite / TS| JSXCALL["jsx(OrderSummary, props)"]
  JSXCALL --> EL["React elements<br/>plain objects: {type, props, key}"]
  EL --> REC["Reconciler (Fiber)<br/>calls components, diffs with the previous tree"]
  REC -->|minimal set of changes| COMMIT["Commit<br/>react-dom applies DOM mutations"]
  COMMIT --> DOM[DOM]
  DOM --> BROWSER["Browser: style → layout → paint"]
  STATE["setState / new props"] -.->|schedules a re-render| REC
```

**Declarative UI:** you describe *what* the UI should look like for the current state. React works out *how* to change the DOM.

## 3. One-way data flow in the Order Summary

```mermaid
flowchart TB
  OS["OrderSummary<br/>state: quantities, coupon, shipping"]
  OS -->|lines| LIL[LineItemList]
  OS -->|applied| CF["CouponField<br/>local: draft, error"]
  OS -->|value| SP[ShippingPicker]
  OS -->|"pricing (derived)"| TP[TotalPanel]
  LIL -.->|"onQuantityChange(sku, qty)"| OS
  CF -.->|"onApply(coupon) / onRemove()"| OS
  SP -.->|"onChange(method)"| OS
```

Solid arrows: props (data down). Dotted arrows: callbacks (events up).

## 4. Component → element → tree

```mermaid
flowchart LR
  F["function TotalPanel(props)"] -->|"React calls it during render"| R["returns elements<br/>{ type: 'section', props: {…} }"]
  R --> T["becomes a node in the tree<br/>(a Fiber) at a position"]
  T -->|"same type + same position (+ key)"| KEEP["state is kept"]
  T -->|"different type or key"| NEW["old subtree removed, new one mounted"]
```

A component is just a function. It must be **pure**: given the same props, state and context, it returns the same elements and changes nothing that existed before it was called.
