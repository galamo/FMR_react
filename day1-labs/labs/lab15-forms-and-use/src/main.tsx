import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Intro } from '@shared/ui/LabInfo';
import { LabShell, type LabRoute } from '@shared/ui/LabShell';
import { FlowPage } from './FlowPage';
import { EditTitleForm } from './with/EditTitleForm';
import { OptimisticLikes } from './with/OptimisticLikes';
import { UserSection } from './with/UserName';
import { EditTitleFormWrongStatus, UserSectionEffect, WaitingLikes } from './without/ManualForms';

const routes: LabRoute[] = [
  {
    path: 'without-actions',
    label: 'Manual pending, waiting list, fetch on mount',
    group: 'Without',
    render: () => (
      <>
        <Intro kind="without" title="Without React 19 form primitives">
          <ul>
            <li><code>useFormStatus</code> is called in the component that renders the form, so <code>pending</code> is always false.</li>
            <li>Likes wait 800 ms for the server and fail silently.</li>
            <li>The user is fetched in <code>useEffect</code> on every mount.</li>
          </ul>
        </Intro>
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <EditTitleFormWrongStatus />
          <WaitingLikes />
        </div>
        <UserSectionEffect />
      </>
    ),
  },
  {
    path: 'with-actions',
    label: 'useActionState, useOptimistic, use()',
    group: 'With',
    render: () => (
      <>
        <Intro kind="with" title="With actions, optimistic UI and use()">
          The form’s <code>action</code> comes from <code>useActionState</code>, the button reads <code>useFormStatus</code> as a child, likes are
          optimistic, and the user is read from one module-level promise with <code>use()</code>.
        </Intro>
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <EditTitleForm />
          <OptimisticLikes />
        </div>
        <UserSection />
      </>
    ),
  },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell title="Lab 15 · Forms, optimistic UI and use()" subtitle="useActionState, useFormStatus, useOptimistic and use(promise)" routes={routes} usesApi />
  </StrictMode>,
);
