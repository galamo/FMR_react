import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Intro } from '@shared/ui/LabInfo';
import { LabShell, type LabRoute } from '@shared/ui/LabShell';
import { FlowPage } from './FlowPage';
import { reportWebVitals } from './reportWebVitals';
import { VitalsApp } from './VitalsApp';

reportWebVitals();

const routes: LabRoute[] = [
  {
    path: 'without-vitals',
    label: 'Users: layout shift + slow input',
    group: 'Without',
    render: () => (
      <>
        <Intro kind="without" title="Without care for the vitals">
          On <strong>Users</strong>, a tall banner is inserted above the list shortly after the data arrives (CLS), and every row does extra work on each render
          (INP). Open Users, wait, type in Search, then go back to Home. Code: <code>src/pages/Users.tsx</code> → <code>UsersSlow</code>
        </Intro>
        <VitalsApp basename="/without-vitals" variant="slow" />
      </>
    ),
  },
  {
    path: 'with-vitals',
    label: 'Users: reserved space + cheap input',
    group: 'With',
    render: () => (
      <>
        <Intro kind="with" title="With the vitals in mind">
          The Users list reserves its space with skeletons and a fixed summary slot, and rows do no extra work. Same data, same 2.2 s wait. Code:{' '}
          <code>UsersFast</code>
        </Intro>
        <VitalsApp basename="/with-vitals" variant="fast" />
      </>
    ),
  },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell title="Lab 18 · Core Web Vitals" subtitle="LCP, INP and CLS measured in the page with web-vitals" routes={routes} usesApi />
  </StrictMode>,
);
