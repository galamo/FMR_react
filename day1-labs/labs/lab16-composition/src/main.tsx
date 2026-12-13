import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Intro } from '@shared/ui/LabInfo';
import { LabShell, type LabRoute } from '@shared/ui/LabShell';
import { FlowPage } from './FlowPage';
import { ComposedPage } from './with/ComposedPage';
import { ConfiguredPage } from './without/ConfiguredPage';

const routes: LabRoute[] = [
  {
    path: 'without-composition',
    label: 'Config props, div table, forwardRef',
    group: 'Without',
    render: () => (
      <>
        <Intro kind="without" title="Without composition">
          A panel configured through props (<code>text</code>, <code>showButton</code>, <code>buttonLabel</code>…), a table made of divs, a{' '}
          <code>forwardRef</code> input and a theme passed by hand through each layer. Code: <code>src/without/ConfiguredPage.tsx</code>
        </Intro>
        <ConfiguredPage />
      </>
    ),
  },
  {
    path: 'with-composition',
    label: 'children slot, MUI, ref prop, context',
    group: 'With',
    render: () => (
      <>
        <Intro kind="with" title="With composition">
          <code>Panel</code> takes <code>children</code>, the table is MUI, <code>TextField</code> takes <code>ref</code> as a normal prop, and the
          theme lives in <code>&lt;ThemeContext value=…&gt;</code>. Code: <code>src/with/</code>
        </Intro>
        <ComposedPage />
      </>
    ),
  },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell title="Lab 16 · Composition, slots, ref as a prop" subtitle="children slots, a UI package (MUI), React 19 ref prop and context shorthand" routes={routes} />
  </StrictMode>,
);
