import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Intro } from '@shared/ui/LabInfo';
import { LabShell, type LabRoute } from '@shared/ui/LabShell';
import { TasksApp } from './declarative/TasksApp';
import { FlowPage } from './FlowPage';
import { ImperativeTasks } from './imperative/ImperativeTasks';

const routes: LabRoute[] = [
  {
    path: 'without-react',
    label: 'Tasks: imperative DOM',
    group: 'Without',
    render: () => (
      <>
        <Intro kind="without" title="Without React: imperative DOM updates">
          The screen is built with <code>document.createElement</code> and every click handler patches the DOM by hand. Click{' '}
          <strong>Mark done</strong> on “Write the agenda” and watch <strong>Open tasks</strong>: it stays at 1. The handler forgot one place.
          Code: <code>src/imperative/ImperativeTasks.tsx</code>
        </Intro>
        <ImperativeTasks />
      </>
    ),
  },
  {
    path: 'with-react',
    label: 'Tasks: declarative components',
    group: 'With',
    render: () => (
      <>
        <Intro kind="with" title="With React: UI as a function of state">
          <code>App</code> owns <code>tasks</code> and <code>showList</code>. <code>TaskList</code> and <code>TaskItem</code> only receive props and
          call <code>onToggle(id)</code>. The counter is computed during render, so it cannot go stale. Code: <code>src/declarative/</code>
        </Intro>
        <TasksApp />
      </>
    ),
  },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell title="Lab 9 · Declarative UI" subtitle="Props, state, events, conditional render and composition, versus imperative DOM code" routes={routes} />
  </StrictMode>,
);
