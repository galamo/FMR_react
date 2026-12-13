import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Intro } from '@shared/ui/LabInfo';
import { LabShell, type LabRoute } from '@shared/ui/LabShell';
import { DrilledSettings } from './drilled/DrilledSettings';
import { FlowPage } from './FlowPage';
import { NotesFilter, NotesFilterSynced } from './NotesFilter';
import { SettingsSection } from './settings/SettingsSection';
import { ControlledTitleEager, UncontrolledTitle } from './UncontrolledTitle';

const routes: LabRoute[] = [
  {
    path: 'without-ownership',
    label: 'Synced copies, eager validation, prop drilling',
    group: 'Without',
    render: () => (
      <>
        <Intro kind="without" title="Without clear state ownership">
          <ul>
            <li>The filtered list and the total are <strong>copies</strong> in state, synced by an Effect: two renders per key.</li>
            <li>The title is controlled and validated on every keystroke: it nags while you type.</li>
            <li>Settings are three <code>useState</code>s drilled through two components that do not use them.</li>
          </ul>
        </Intro>
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <NotesFilterSynced />
          <ControlledTitleEager />
        </div>
        <DrilledSettings />
      </>
    ),
  },
  {
    path: 'with-ownership',
    label: 'Derived, uncontrolled, reducer + context',
    group: 'With',
    render: () => (
      <>
        <Intro kind="with" title="With one owner per value">
          Only the input is state; the rows and total are computed during render. The title is uncontrolled (a ref) and validated on blur.
          Settings live in one reducer behind <code>&lt;SettingsContext value=…&gt;</code>, and <code>Preview</code> takes no props.
        </Intro>
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <NotesFilter />
          <UncontrolledTitle />
        </div>
        <SettingsSection />
      </>
    ),
  },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell title="Lab 13 · State ownership" subtitle="Local state, derived values, controlled vs uncontrolled, useReducer and Context" routes={routes} />
  </StrictMode>,
);
