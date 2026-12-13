import { useState } from 'react';
import { DataTextEffect } from './DataText';
import { EagerDetailsPanel } from './EagerDetailsPanel';
import { ErrorBoundary } from './ErrorBoundary';

/**
 * ❌ Static import, no Suspense, no boundary around the feature.
 * "Crash details" throws during render. Nothing below the app root catches it, so React unmounts
 * the WHOLE tree: neighbor, data, everything. (The outer boundary here stands in for that white screen,
 * so the lab navigation keeps working.)
 */
function Page() {
  const [showDetails, setShowDetails] = useState(false);
  const [crash, setCrash] = useState(false);

  return (
    <div className="stack" style={{ gap: '1rem' }}>
      <p className="callout callout-info">Neighbor stays visible… until something below it crashes.</p>
      <section className="card stack" aria-label="Code">
        <h2>Code</h2>
        <div className="row">
          <button type="button" className="btn btn-primary" onClick={() => setShowDetails(true)} disabled={showDetails}>
            Show details
          </button>
          <button type="button" className="btn" onClick={() => setCrash(true)}>
            Crash details
          </button>
        </div>
        {showDetails && <EagerDetailsPanel crash={crash} />}
      </section>
      <section className="card stack" aria-label="Data">
        <h2>Data</h2>
        <DataTextEffect />
      </section>
    </div>
  );
}

export function WithoutBoundaries() {
  const [resetKey, setResetKey] = useState(0);
  return (
    <ErrorBoundary
      resetKey={resetKey}
      fallback={
        <div className="card stack" style={{ minHeight: 260, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
          <div className="stack">
            <h2>The whole page is gone</h2>
            <p className="muted">
              In a real app this is a blank white screen: one render error in the details panel unmounted the neighbor and the data too.
            </p>
            <button type="button" className="btn btn-primary" onClick={() => setResetKey((k) => k + 1)}>
              Reload the page
            </button>
          </div>
        </div>
      }
    >
      <Page key={resetKey} />
    </ErrorBoundary>
  );
}
