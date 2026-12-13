import { StrictMode, type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';
import { Intro } from '@shared/ui/LabInfo';
import { LabShell, routesFromDemos, type LabRoute } from '@shared/ui/LabShell';
import { HostPage } from './example/HostPage';
// eslint-disable-next-line no-restricted-imports -- the lab shell shows the kit's own living docs page
import { PanelExamples } from './example/panel-kit/Panel.examples';
import { FlowPage } from './FlowPage';

const exercises = import.meta.glob<ComponentType>('./exercises/*/demo.tsx', { eager: true, import: 'default' });
const solutions = import.meta.glob<ComponentType>('../solutions/*/demo.tsx', { eager: true, import: 'default' });

const routes: LabRoute[] = [
  {
    path: 'host',
    label: 'Two teams, one kit',
    group: 'Example',
    render: () => (
      <>
        <Intro kind="info" title="A panel kit with a public contract">
          Our widget and another team's widget (in its own React root) build on the same panel-kit, through its public entry only. Try the page
          with the keyboard: Tab, Enter, Space, and “/”.
        </Intro>
        <HostPage />
      </>
    ),
  },
  { path: 'kit-examples', label: 'Kit examples (living docs)', group: 'Example', render: () => <PanelExamples /> },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
  ...routesFromDemos(exercises, 'Exercises'),
  ...routesFromDemos(solutions, 'Solutions'),
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell title="Lab 8 · Composition and component contracts" subtitle="Slots, controlled APIs, refs, public entry and peer dependencies" routes={routes} usesApi />
  </StrictMode>,
);
