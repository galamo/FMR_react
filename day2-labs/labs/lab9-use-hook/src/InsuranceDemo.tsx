import { Component, Suspense, useState, type ReactNode } from 'react';
import { INSURANCE_DEFAULT_DELAY_MS, INSURANCE_ENDPOINT, type InsuranceDetails as Policy } from '@shared/contracts/insurance';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { InsuranceDetails } from './InsuranceDetails';
import { startInsuranceRequest } from './insuranceApi';

class InsuranceErrorBoundary extends Component<{ children: ReactNode; onRetry: () => void }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="callout callout-danger">
        <p role="alert">Could not load the policy. Make sure the course API is running, then retry.</p>
        <Button onClick={this.props.onRetry}>Retry</Button>
      </div>
    );
  }
}

export function InsuranceDemo({ initialPolicy }: { initialPolicy: Promise<Policy> }) {
  const [delayMs, setDelayMs] = useState(INSURANCE_DEFAULT_DELAY_MS);
  const [load, setLoad] = useState({ policy: initialPolicy, version: 0, visible: true });

  function start(visible: boolean, simulateError = false) {
    // One Promise per explicit request. The state updater only stores it.
    const policy = startInsuranceRequest(delayMs, simulateError);
    setLoad((current) => ({ policy, version: current.version + 1, visible }));
  }

  return (
    <>
      <Card title="Insurance details">
        <p className="muted">Fictional home insurance policy, delivered over HTTP by the course API.</p>
        <div className="row">
          <label htmlFor="insurance-delay">API delay for next request</label>
          <select id="insurance-delay" value={delayMs} onChange={(event) => setDelayMs(Number(event.target.value))}>
            <option value={0}>No added delay</option>
            <option value={1000}>1 second</option>
            <option value={INSURANCE_DEFAULT_DELAY_MS}>2.5 seconds</option>
            <option value={5000}>5 seconds</option>
          </select>
        </div>
        <div className="row insurance-actions">
          <Button variant="primary" onClick={() => start(true)}>Reload details</Button>
          <Button onClick={() => start(false)}>Preload only</Button>
          <Button disabled={load.visible} onClick={() => setLoad((current) => ({ ...current, visible: true }))}>Show details</Button>
          <Button variant="ghost" onClick={() => start(true, true)}>Simulate server error</Button>
        </div>

        {load.visible ? (
          // A fresh request resets the error boundary and lets the fallback show again.
          <InsuranceErrorBoundary key={load.version} onRetry={() => start(true)}>
            <Suspense fallback={
              <p className="callout callout-info" role="status">
                <span className="spinner insurance-spinner" aria-hidden="true" /> Loading insurance details…
              </p>
            }>
              <InsuranceDetails policy={load.policy} />
            </Suspense>
          </InsuranceErrorBoundary>
        ) : (
          <p className="callout callout-info">
            Request started. The details component is not mounted. Select <strong>Show details</strong> to read the same promise.
          </p>
        )}
      </Card>

      <Card title="When to use use(promise)">
        <p>
          Use it when a component needs async data to render and you can start a stable promise early:
          at app startup, in a route loader, or just before navigating. Here, <code>GET {INSURANCE_ENDPOINT}</code> starts
          before the details component renders. Only that section waits; the page and its controls stay usable.
        </p>
        <p>
          Try <strong>Preload only</strong> with Network open. Show the details while the request is pending to see Suspense,
          or wait for the response first: <strong>Show details</strong> reads the same promise without another request.
        </p>
        <p>
          Fetching in a mount Effect starts after the component commits. Starting early can overlap the request with other work;
          <code> use()</code> itself does not fetch or cache anything. For shared server state with caching, refetching,
          and invalidation, see TanStack Query in Lab 6.
        </p>
      </Card>
    </>
  );
}
