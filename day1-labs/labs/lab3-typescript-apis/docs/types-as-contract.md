# Types as a contract

Diagrams used on the Lab 3 slides.

## 1. From the network to the UI

```mermaid
flowchart LR
  API["api.getJson(url)<br/><b>unknown</b>"] --> G{"type guard<br/>isOrder(x): x is Order"}
  G -->|passes| S["AsyncState&lt;Order[]&gt;<br/>{ status: 'success', data }"]
  G -->|fails| E["AsyncState&lt;Order[]&gt;<br/>{ status: 'error', error }"]
  S --> V["AsyncView&lt;Order[]&gt;<br/>exhaustive switch"]
  E --> V
  V --> T["DataTable&lt;Order&gt;<br/>columns: Column&lt;Order&gt;[]"]
  T --> R["render(value: Order[K])"]
```

`as Order[]` would skip the guard: the compiler is happy, the bug moves to runtime.

## 2. Discriminated union: what each status allows

```mermaid
flowchart TB
  A["AsyncState&lt;T&gt;"] --> I["status: 'idle'"]
  A --> L["status: 'loading'"]
  A --> S["status: 'success'<br/>data: T"]
  A --> E["status: 'error'<br/>error: Error"]
```

Checking `state.status` narrows the type: `data` only exists inside `if (state.status === 'success')`.

## 3. `Column<T>`: a mapped type turned into a union

```text
Column<Order> = { [K in keyof Order]-?: ColumnFor<Order, K> }[keyof Order]

            = ColumnFor<Order, 'id'>        // render?: (value: string, row) => …
            | ColumnFor<Order, 'status'>    // render?: (value: OrderStatus, row) => …
            | ColumnFor<Order, 'total'>     // render?: (value: Money, row) => …
            | …
```

## 4. Annotation vs `satisfies`

| | `const cols: Column<Order>[] = [...]` | `const cols = [...] satisfies readonly Column<Order>[]` |
|---|---|---|
| Checks each column | ✅ | ✅ |
| Contextual types for `render` params | ✅ | ✅ |
| Keeps literal keys (`'status'`, not `keyof Order`) | ❌ widened | ✅ |
| `(typeof cols)[number]['key']` | `keyof Order` | `'id' \| 'customer' \| …` |
