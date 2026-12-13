/**
 * Exercise 2: package and consume (stretch-safe).
 *
 * The "returns team" widget. Problems:
 *  - it imports panel-kit's INTERNAL files (npm run lint:lab8 flags them);
 *  - panel-kit/package.json lists react as a dependency: a consumer could end up with two copies
 *    of React (broken hooks, "Invalid hook call");
 *  - there is no way to focus the search from the keyboard shortcut "/".
 *
 * 1. panel-kit/index.ts: export the components and prop types only.
 * 2. panel-kit/package.json: react + react-dom → peerDependencies; add an "exports" field.
 * 3. panel-kit/SearchField.tsx: a ref prop + useImperativeHandle → { focus, clear } only.
 * 4. Here: import ONLY from './panel-kit'; on "/" (when not typing in a field) call searchRef.current?.focus().
 *    "Clear search" calls searchRef.current?.clear().
 * 5. CONSUMING.md: install, peer dependencies, one usage example, what is public and stable.
 * Done when: npm run test:lab8 -- ex2  passes.
 */
import { useState } from 'react';
import { orders } from '@shared/data/orders';
import { Button } from '@shared/ui/Button';
import { Panel } from './panel-kit/Panel';
import { SearchField } from './panel-kit/SearchField';

export function ReturnsWidget() {
  const [query, setQuery] = useState('');
  const eligible = orders.filter((o) => o.status === 'shipped' || o.status === 'cancelled');
  const q = query.trim().toLowerCase();
  const shown = q ? eligible.filter((o) => `${o.id} ${o.customer}`.toLowerCase().includes(q)) : eligible;

  return (
    <Panel>
      <Panel.Header>Returns desk</Panel.Header>
      <Panel.Body>
        <SearchField label="Search returns" placeholder="Press / to search" onSearch={setQuery} />
        <ul className="list-plain" aria-label="Return candidates">
          {shown.map((o) => (
            <li key={o.id}>
              {o.id} · {o.customer} · {o.status}
            </li>
          ))}
        </ul>
      </Panel.Body>
      <Panel.Actions>
        <Button onClick={() => setQuery('')}>Clear search</Button>
      </Panel.Actions>
    </Panel>
  );
}
