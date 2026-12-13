/**
 * Living documentation: every supported way to use the kit, rendered on the "Kit examples" page.
 * If an example here stops compiling, the public API changed: bump the major version.
 */
import { useState } from 'react';
import { Button } from '@shared/ui/Button';
import { Disclosure, Panel, SearchField } from './index';

export function PanelExamples() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  return (
    <div className="stack" style={{ gap: '1rem' }}>
      <Panel>
        <Panel.Header>1 · A plain panel</Panel.Header>
        <Panel.Body>Header + Body. The section is named by its heading.</Panel.Body>
      </Panel>

      <Panel collapsible defaultOpen={false} density="compact">
        <Panel.Header>2 · Collapsible, uncontrolled (starts closed), compact</Panel.Header>
        <Panel.Body>The panel owns its open state. Tab to the heading button, press Enter or Space.</Panel.Body>
        <Panel.Actions>
          <Button>Action</Button>
        </Panel.Actions>
      </Panel>

      <Panel collapsible open={open} onOpenChange={setOpen}>
        <Panel.Header extra={<span className="badge">{open ? 'open' : 'closed'}</span>}>3 · Collapsible, controlled by the parent</Panel.Header>
        <Panel.Body>The parent owns `open`. It could store it in the URL or close it from elsewhere.</Panel.Body>
      </Panel>
      <Button onClick={() => setOpen((o) => !o)}>Toggle example 3 from outside</Button>

      <Panel>
        <Panel.Header>4 · Disclosure and SearchField</Panel.Header>
        <Panel.Body>
          <Disclosure summary="Shipping rules">Orders over $50 ship free.</Disclosure>
          <SearchField label="Search the docs" onSearch={setQuery} />
          <p className="small muted">query: “{query}”</p>
        </Panel.Body>
      </Panel>
    </div>
  );
}
