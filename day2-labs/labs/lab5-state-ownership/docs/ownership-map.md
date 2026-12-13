# Ownership map: the Orders Desk

Every value has exactly **one owner**. Everything else reads it, or derives from it.

```mermaid
flowchart LR
  subgraph Server["Server state"]
    API[(lab API<br/>GET /api/t/acme/orders)]
  end
  subgraph URL["Navigation state"]
    Q["?status=paid&q=ada"]
  end
  subgraph Desk["OrdersDesk (local UI state)"]
    R["useReducer<br/>selection: Set&lt;id&gt;"]
    C["useState<br/>isCancelling"]
  end
  API --> H[useTenantOrders] --> D
  Q --> D["derived in render<br/>visible rows · totals · selected count"]
  R --> D
  D --> T[OrderTable]
  T -.->|onToggle| R
  F[FilterBar] -.->|onStatusChange| Q
  F -.->|"same handler: prune"| R
```

## The five kinds of state

| Kind | Example in this lab | Owner | Smell when it's wrong |
|---|---|---|---|
| Local UI | selection, "is cancelling" | the closest component that needs it | lifted to the top "just in case" |
| Derived | visible rows, totals, counts | nobody: computed during render | stored in `useState` + synced by an Effect |
| Server | orders | the data layer (`useTenantOrders`, later TanStack Query) | copied into component state and edited |
| Navigation | status and search filters | the URL | lost on reload, Back doesn't work, links don't share |
| Host-owned | signed-in user, tenant | the page that embeds the widgets | each widget keeps its own copy |

## Controlled vs uncontrolled

| | Controlled (`value` + `onChange`) | Uncontrolled (`defaultValue`, DOM owns it) |
|---|---|---|
| Who owns the value | the parent | the input itself |
| Follows outside changes (Back button) | ✅ | ❌ only read on mount |
| Re-renders per keystroke | the owner | none |
| Used here for | the Status select | the search box |

## Event handler, not Effect

When a filter changes, the selection must drop hidden orders. Do it in the **same event handler**:

```ts
function changeStatus(next: StatusFilter) {
  setStatusParam(next);                                          // URL
  dispatch({ type: 'prune', visibleIds: filterOrders(orders, next, query).map((o) => o.id) });
}
```

An Effect that "watches" the filter would fix the selection one render late, and run on reload too.
