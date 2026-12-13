import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Intro } from '@shared/ui/LabInfo';
import { LabShell, type LabRoute } from '@shared/ui/LabShell';
import { FlowPage } from './FlowPage';
import { NotesPage } from './NotesPage';

const routes: LabRoute[] = [
  {
    path: 'without-owner',
    label: 'Notes: last answer wins',
    group: 'Without',
    render: () => (
      <>
        <Intro kind="without" title="Without one owner and cancellation">
          The Effect never aborts, never checks which request answered, and the panel keeps its own copy of the notes. Try: All → Empty,
          Broken, and Slow → All quickly. Code: <code>src/useNotes.ts</code> (<code>useNotesNaive</code>), <code>src/NotesPanel.tsx</code>
        </Intro>
        <NotesPage variant="naive" />
      </>
    ),
  },
  {
    path: 'with-owner',
    label: 'Notes: useNotes with abort',
    group: 'With',
    render: () => (
      <>
        <Intro kind="with" title="With one owner, cancellation and explicit states">
          <code>useNotes</code> aborts the previous request in cleanup and knows which request its data belongs to. The panel renders exactly one
          of Loading / Error / No notes / the list, straight from the hook.
        </Intro>
        <NotesPage variant="owned" />
      </>
    ),
  },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell title="Lab 14 · Server state without a cache library" subtitle="Loading, error, empty, cancellation, and one owner for the payload" routes={routes} usesApi />
  </StrictMode>,
);
