import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ApiStatus } from '@shared/ui/ApiStatus';
import '@shared/ui/styles.css';

function HarnessSetup() {
  return (
    <main className="lab-main">
      <ApiStatus />
      <h1>ShopOps harness</h1>
      <p>
        The embedding harness command is wired. Host content and widget mounting land with Labs 10 and 12.
        Start <code>npm run api</code> if the banner above is showing.
      </p>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HarnessSetup />
  </StrictMode>,
);
