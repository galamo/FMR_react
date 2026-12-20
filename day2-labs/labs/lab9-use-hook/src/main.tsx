import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { LabShell } from '@shared/ui/LabShell';
import { InsuranceDemo } from './InsuranceDemo';
import { startInsuranceRequest } from './insuranceApi';
import './insurance.css';

// Start the HTTP request before React renders anything. Pass the Promise, not
// the awaited data, so React can show the shell and Suspense fallback immediately.
const initialPolicy = startInsuranceRequest();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell
      title="Lab 9 · React use() and Suspense"
      subtitle="Start an insurance request before rendering, then read the result in a client component"
      routes={[{ path: 'insurance', label: 'Insurance details', group: 'Example', render: () => <InsuranceDemo initialPolicy={initialPolicy} /> }]}
    />
  </StrictMode>,
);
