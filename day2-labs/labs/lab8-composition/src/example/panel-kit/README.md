# @shopops/panel-kit

Composable, accessible panels for ShopOps widgets.

```bash
npm install @shopops/panel-kit     # your app provides react and react-dom 19 (peer dependencies)
```

```tsx
import { Panel, Disclosure, SearchField, type SearchFieldHandle } from '@shopops/panel-kit';

<Panel collapsible defaultOpen>
  <Panel.Header extra={<span className="badge">3</span>}>Returns desk</Panel.Header>
  <Panel.Body>
    <SearchField ref={searchRef} label="Search returns" onSearch={setQuery} />
  </Panel.Body>
  <Panel.Actions>
    <button onClick={() => searchRef.current?.clear()}>Clear</button>
  </Panel.Actions>
</Panel>
```

| Public and stable | Internal |
|---|---|
| `Panel` (+ `Header`, `Body`, `Actions`), `Disclosure`, `SearchField` | `PanelContext`, `useControllableState`, file names |
| `PanelProps`, `DisclosureProps`, `OpenState`, `SearchFieldProps`, `SearchFieldHandle`, `Density` | markup and CSS class names (`pk-*`) |

- Collapsible parts are **controlled** (`open` + `onOpenChange`) **or uncontrolled** (`defaultOpen`), never both.
- `SearchFieldHandle` is exactly `{ focus(): void; clear(): void }`.
- Styles use the `--so-*` design tokens only. See every supported usage in `Panel.examples.tsx`.
