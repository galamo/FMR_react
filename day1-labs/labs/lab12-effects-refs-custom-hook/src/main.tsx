import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Intro } from '@shared/ui/LabInfo';
import { LabShell, type LabRoute } from '@shared/ui/LabShell';
import { FetchPanel, NaiveFetchPanel } from './FetchPanel';
import { FlowPage } from './FlowPage';
import { LayoutCompare } from './LayoutCompare';
import { TicksSection } from './Ticks';

const routes: LabRoute[] = [
  {
    path: 'without-cleanup',
    label: 'useEffect sizing, leaking interval, naive fetch',
    group: 'Without',
    render: () => (
      <>
        <Intro kind="without" title="Without the right effect and cleanup">
          <ul>
            <li>The box is sized in <code>useEffect</code>: painted at auto first, then it grows.</li>
            <li>The interval has no cleanup and reads <code>interval</code> once: it never retimes and keeps logging after unmount.</li>
            <li>The fetch effect neither aborts nor checks which request answered.</li>
          </ul>
        </Intro>
        <LayoutCompare show="effect" />
        <TicksSection show="bad" />
        <NaiveFetchPanel />
      </>
    ),
  },
  {
    path: 'with-cleanup',
    label: 'useLayoutEffect, cleaned interval, useFetch',
    group: 'With',
    render: () => (
      <>
        <Intro kind="with" title="With the right effect and cleanup">
          <code>useLayoutEffect</code> sizes before paint, the interval is cleared in cleanup and listed in deps, and <code>useFetch</code> aborts the
          previous request and derives <code>loading</code>. Code: <code>src/useFetch.ts</code>, <code>src/Ticks.tsx</code>
        </Intro>
        <LayoutCompare show="layout" />
        <TicksSection show="good" />
        <FetchPanel />
      </>
    ),
  },
  {
    path: 'compare',
    label: 'Plan screen (side by side)',
    group: 'Compare',
    render: () => (
      <>
        <Intro kind="info" title="Both behaviors on one page, as in the plan">
          Change <strong>Interval ms</strong> to 2000: only “Cleaned interval” retimes. Then <strong>Unmount ticks</strong>: the log keeps getting
          red “bad tick” lines. That leftover log is the bug.
        </Intro>
        <LayoutCompare show="both" />
        <FetchPanel />
        <TicksSection show="both" />
      </>
    ),
  },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell title="Lab 12 · Effects, refs, custom hook" subtitle="Effects sync with the outside, cleanup, layout effects, and a useFetch contract" routes={routes} usesApi />
  </StrictMode>,
);
