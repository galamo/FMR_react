import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { LabShell } from '@shared/ui/LabShell';
import { FlowPage } from './FlowPage';
import { OrdersExample } from './OrdersExample';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell
      title="Lab 10 · From prop drilling to useContext"
      subtitle="Share a ShopOps order filter between components in different branches"
      routes={[
        { path: 'without-context', label: 'Prop drilling', group: 'Without', render: () => <OrdersExample variant="props" /> },
        { path: 'with-context', label: 'useContext', group: 'With', render: () => <OrdersExample variant="context" /> },
        { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
      ]}
    />
  </StrictMode>,
);
