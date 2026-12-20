import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Intro } from '@shared/ui/LabInfo';
import { LabShell, type LabRoute } from '@shared/ui/LabShell';
import { BrokenDebouncedFilter, DebouncedFilter } from './DebouncedFilter';
import { FlowPage } from './FlowPage';
import { ProductAggregations } from './ProductAggregations';
import { SelectableList, SelectableListPlain } from './SelectableList';
import { BlockingFilter, TransitionFilter } from './TransitionFilter';

const routes: LabRoute[] = [
  {
    path: 'without-optimizing',
    label: 'Blocking filter, broken debounce, plain rows',
    group: 'Without',
    render: () => (
      <>
        <Intro kind="without" title="Without the right tool">
          <ul>
            <li>The 3000-row list updates synchronously with the input.</li>
            <li>The debounced function is re-created every render, so it never merges keystrokes.</li>
            <li>Rows are not memo’d and get a new inline callback, so every parent tick re-renders all of them.</li>
          </ul>
        </Intro>
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <BlockingFilter />
          <BrokenDebouncedFilter />
        </div>
        <SelectableListPlain />
        <ProductAggregations memoized={false} />
      </>
    ),
  },
  {
    path: 'with-optimizing',
    label: 'Transition, debounce, memo + useCallback',
    group: 'With',
    render: () => (
      <>
        <Intro kind="with" title="With transition, debounce and memo">
          Transition keeps the input responsive while React renders the list. Debounce waits and then renders once.
        </Intro>
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <TransitionFilter />
          <DebouncedFilter />
        </div>
        <SelectableList />
        <ProductAggregations memoized />
      </>
    ),
  },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell title="Lab 19 · memo, transitions and debounce" subtitle="Keep input responsive, render less often, skip unchanged rows" routes={routes} />
  </StrictMode>,
);
