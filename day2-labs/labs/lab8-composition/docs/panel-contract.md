# Component contracts: composition, controlled state, refs, packaging

## Config props → slots

```tsx
// Before: every screen adds a prop (12 and counting)
<OrderPanel headerTitle="Flagged" headerIcon="⚑" headerBadge="2" collapsible startCollapsed
            footerButtons={[{ label: 'Export', onClick }]} body={<List />} compact />

// After: the caller composes; the kit owns structure and accessibility
<Panel collapsible defaultOpen={false} density="compact">
  <Panel.Header extra={<span className="badge">2</span>}>⚑ Flagged</Panel.Header>
  <Panel.Body><List /></Panel.Body>
  <Panel.Actions><Button onClick={onExport}>Export</Button></Panel.Actions>
</Panel>
```

```mermaid
flowchart TB
  P["&lt;Panel&gt;<br/>section aria-labelledby · PanelContext value"] --> H["Panel.Header<br/>h3#heading › button aria-expanded aria-controls"]
  P --> B["Panel.Body<br/>div#body hidden={!open}"]
  P --> A["Panel.Actions<br/>footer (only when open)"]
  C[(PanelContext<br/>ids · open · toggle · density)] -.-> H
  C -.-> B
  C -.-> A
```

The slots read ids and state from context (`<PanelContext value={…}>`, the React 19 provider shorthand). The caller never wires ids or state.

## Controlled XOR uncontrolled, in the type

```ts
type OpenState =
  | { open: boolean; onOpenChange: (open: boolean) => void; defaultOpen?: never } // the parent owns it
  | { open?: never; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void }; // the panel owns it
```

| Call | Compiles? | Why |
|---|---|---|
| `<Panel collapsible defaultOpen={false}>` | ✅ | uncontrolled |
| `<Panel collapsible open={o} onOpenChange={setO}>` | ✅ | controlled |
| `<Panel collapsible open>` | ❌ | controlled without a way to change it |
| `<Panel collapsible open defaultOpen onOpenChange={f}>` | ❌ | two owners |

The mode is fixed at the first render (`useControllableState`), like a native `<input>`.

## Accessibility you get for free from semantic HTML

| Need | Element | Free behavior |
|---|---|---|
| A named landmark | `<section aria-labelledby={headingId}>` | role `region` with the heading as its name |
| Page outline | `<h3>` (configurable `headingLevel`) | heading navigation in screen readers |
| Toggle | `<button aria-expanded aria-controls>` | focus, Enter, Space, "expanded/collapsed" |
| Hidden content | `hidden` attribute | removed from the accessibility tree and the tab order |

## Refs, sparingly

```mermaid
sequenceDiagram
  participant W as ReturnsWidget
  participant S as SearchField
  participant I as <input> (private)
  W->>S: ref={searchRef}  (React 19: a normal prop)
  S->>S: useImperativeHandle → { focus, clear }
  Note over W: user presses "/"
  W->>S: searchRef.current.focus()
  S->>I: inputRef.current.focus()
```

- **`ref` as a prop**: no `forwardRef` in React 19.
- **`useImperativeHandle`**: expose verbs (`focus`, `clear`), never the DOM node. The kit stays free to change its markup.
- **Callback ref with cleanup**: `ref={(node) => { observer.observe(node); return () => observer.disconnect(); }}`. React runs the cleanup on unmount, so you don't need an Effect or a stored node.

## Packaging: the public contract

```mermaid
flowchart LR
  Tokens[tokens.css · shared/ui] --> Kit[panel-kit internals<br/>Panel · Disclosure · SearchField · PanelContext · cx]
  Kit --> Entry[index.ts<br/>components + prop types]
  Entry --> W1[OrdersWidget]
  Entry --> W2[ReturnsWidget<br/>other team, own root]
  Peer[(react, react-dom<br/>peerDependencies)] -.-> Kit
  W2 -. "deep import ✗ (ESLint + exports)" .-> Kit
```

| Concern | Where | Rule |
|---|---|---|
| What is public | `index.ts` | named exports of components + their types; nothing else |
| Deep imports | `package.json` `exports`, ESLint `no-restricted-imports` | only `"."` is reachable |
| One React | `peerDependencies` | the app provides react/react-dom; the kit never bundles them |
| Living docs | `Panel.examples.tsx` | every supported usage; if it stops compiling, it is a breaking change |
| Look and feel | `panel-kit.css` on `--so-*` tokens | no raw colors: themes and dark mode follow the tokens |
