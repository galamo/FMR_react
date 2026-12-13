import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Intro } from '@shared/ui/LabInfo';
import { LabShell, type LabRoute } from '@shared/ui/LabShell';
import { ClientFetchPage } from './ClientFetchPage';
import { FlowPage } from './FlowPage';
import { ServerPage } from './ServerPage';

const routes: LabRoute[] = [
  {
    path: 'without-server',
    label: 'Client fetch (useEffect)',
    group: 'Without',
    render: () => (
      <>
        <Intro kind="without" title="Without server rendering: the data arrives after hydration">
          A client component fetches <code>/api/catalog/products</code> in <code>useEffect</code>. Reload and watch “Loading…” and the extra request
          in the Network tab. Code: <code>src/ClientFetchPage.tsx</code>
        </Intro>
        <ClientFetchPage />
      </>
    ),
  },
  {
    path: 'with-server',
    label: 'Server-rendered list + client islands',
    group: 'With',
    render: () => (
      <>
        <Intro kind="with" title="With a server component (simulated in the lab API)">
          The list is rendered to HTML by <code>ProductListServer</code> inside the API process; the page receives markup, not data. The Like button
          is a client island, and the form calls a server function then revalidates. This is a simulation of the Next.js model: see the Flow page.
        </Intro>
        <ServerPage />
      </>
    ),
  },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell title="Lab 17 · Server Components (simulated)" subtitle="Server-rendered UI, client islands, server functions, versus client fetching" routes={routes} usesApi />
  </StrictMode>,
);
