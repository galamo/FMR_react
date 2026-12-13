import { lazy, Suspense, useState } from 'react';
import { DataText } from './DataText';
import { ErrorBoundary } from './ErrorBoundary';

// ✅ Code splitting: DetailsPanel is a separate chunk, requested on the first render of <DetailsPanel>.
const DetailsPanel = lazy(() => import('./DetailsPanel'));

export function WithBoundaries() {
  const [showDetails, setShowDetails] = useState(false);
  const [crash, setCrash] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [clickMessage, setClickMessage] = useState<string | null>(null);

  return (
    <div className="stack" style={{ gap: '1rem' }}>
      <p className="callout callout-info">Neighbor stays visible.</p>

      <section className="card stack" aria-label="Code">
        <h2>Code</h2>
        <div className="row">
          <button type="button" className="btn btn-primary" onClick={() => setShowDetails(true)} disabled={showDetails}>
            Show details
          </button>
          <button type="button" className="btn" onClick={() => setCrash(true)}>
            Crash details
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              try {
                throw new Error('click failed');
              } catch {
                setClickMessage('Click errors are not caught by the boundary');
              }
            }}
          >
            Throw in click
          </button>
        </div>
        {clickMessage && <p className="callout">{clickMessage}</p>}
        {showDetails && (
          <ErrorBoundary
            resetKey={resetKey}
            fallback={
              <div className="callout callout-danger row" style={{ justifyContent: 'space-between' }}>
                Details failed.
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setCrash(false);
                    setResetKey((k) => k + 1);
                  }}
                >
                  Retry
                </button>
              </div>
            }
          >
            <Suspense fallback={<p>Loading details…</p>}>
              <DetailsPanel crash={crash} />
            </Suspense>
          </ErrorBoundary>
        )}
      </section>

      <section className="card stack" aria-label="Data">
        <h2>Data</h2>
        <Suspense fallback={<p>Loading data…</p>}>
          <DataText />
        </Suspense>
        <p className="demo-note">This is data Suspense with use(), not code splitting: DataText.tsx is a static import.</p>
      </section>
    </div>
  );
}
