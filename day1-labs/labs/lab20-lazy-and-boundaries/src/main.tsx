import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Intro } from '@shared/ui/LabInfo';
import { LabShell, type LabRoute } from '@shared/ui/LabShell';
import { FlowPage } from './FlowPage';
import { WithBoundaries } from './WithBoundaries';
import { WithoutBoundaries } from './WithoutBoundaries';

const routes: LabRoute[] = [
  {
    path: 'without-boundaries',
    label: 'Static import, no boundary',
    group: 'Without',
    render: () => (
      <>
        <Intro kind="without" title="Without lazy loading and error boundaries">
          The details panel is a static import and nothing catches its render errors. Click <strong>Show details</strong>, then{' '}
          <strong>Crash details</strong>. Code: <code>src/WithoutBoundaries.tsx</code>
        </Intro>
        <WithoutBoundaries />
      </>
    ),
  },
  {
    path: 'with-boundaries',
    label: 'lazy + Suspense + ErrorBoundary',
    group: 'With',
    render: () => (
      <>
        <Intro kind="with" title="With a lazy chunk, a Suspense fallback and a feature boundary">
          The details panel loads on demand, a crash stays inside its section with a Retry, and click errors are handled with try/catch. The data
          section uses <code>use()</code> in its own Suspense. Code: <code>src/WithBoundaries.tsx</code>
        </Intro>
        <WithBoundaries />
      </>
    ),
  },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell title="Lab 20 · Lazy loading and error boundaries" subtitle="React.lazy, Suspense, a boundary around one feature, and data Suspense with use()" routes={routes} usesApi />
  </StrictMode>,
);
