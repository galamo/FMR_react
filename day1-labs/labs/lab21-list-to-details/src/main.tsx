import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Intro } from '@shared/ui/LabInfo';
import { LabShell, type LabRoute } from '@shared/ui/LabShell';
import { FlowPage } from './FlowPage';
import { RouterApp } from './with/RouterApp';
import { ReloadApp } from './without/ReloadApp';

const routes: LabRoute[] = [
  {
    path: 'without-router',
    label: 'Plain links, full reloads',
    group: 'Without',
    render: () => (
      <>
        <Intro kind="without" title="Without a router">
          Plain <code>&lt;a href&gt;</code> links and a query string parsed by hand. Type a scratch note, then click a country: the whole page
          reloads and the note is lost. Code: <code>src/without/ReloadApp.tsx</code>
        </Intro>
        <ReloadApp />
      </>
    ),
  },
  {
    path: 'with-router',
    label: 'Routes, Link, useParams',
    group: 'With',
    render: () => (
      <>
        <Intro kind="with" title="With React Router">
          <code>&lt;Link&gt;</code> changes the URL without a reload, <code>&lt;Routes&gt;</code> picks the view, and <code>useParams()</code> reads{' '}
          <code>:countryId</code>. The scratch note survives every navigation. Code: <code>src/with/</code>
        </Intro>
        <RouterApp />
      </>
    ),
  },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell title="Lab 21 · List to details with React Router" subtitle="Routes, Route, Link and a URL parameter" routes={routes} />
  </StrictMode>,
);
