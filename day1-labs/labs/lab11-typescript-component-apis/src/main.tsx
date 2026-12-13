import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Intro } from '@shared/ui/LabInfo';
import { LabShell, type LabRoute } from '@shared/ui/LabShell';
import { FlowPage } from './FlowPage';
import { LoosePage } from './loose/LoosePage';
import { TypedPage } from './typed/TypedPage';

const routes: LabRoute[] = [
  {
    path: 'without-types',
    label: 'Loose types + cast',
    group: 'Without',
    render: () => (
      <>
        <Intro kind="without" title="Without precise types">
          Optional fields instead of a union, <code>key: string</code>, a full-copy draft and <code>as User</code> instead of validation. All of
          it compiles. Every card below has a bug you can trigger. Code: <code>src/loose/LoosePage.tsx</code>
        </Intro>
        <LoosePage />
      </>
    ),
  },
  {
    path: 'with-types',
    label: 'Unions, generics, keyof, Zod',
    group: 'With',
    render: () => (
      <>
        <Intro kind="with" title="With types that model the component API">
          The same five widgets. Wrong usages are compile errors (proved in <code>src/typed/typeErrors.ts</code>), and form input becomes a{' '}
          <code>User</code> only after <code>userSchema.safeParse</code>. Code: <code>src/typed/</code>
        </Intro>
        <TypedPage />
      </>
    ),
  },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell title="Lab 11 · TypeScript for component APIs" subtitle="Discriminated unions, generics, keyof, utility types, Zod at the boundary" routes={routes} />
  </StrictMode>,
);
