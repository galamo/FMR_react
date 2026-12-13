import { useState, useSyncExternalStore } from 'react';
import { configureApi, getApiStats, subscribeToApiStats } from '@shared/api';

interface ApiControlsProps {
  cancelStale: boolean;
  onCancelStaleChange: (value: boolean) => void;
}

/** Latency slider + request counters, so races are visible in the classroom. */
export function ApiControls({ cancelStale, onCancelStaleChange }: ApiControlsProps) {
  const stats = useSyncExternalStore(subscribeToApiStats, getApiStats);
  const [maxLatency, setMaxLatency] = useState(1200);

  return (
    <section className="card stack" aria-label="API controls">
      <h2>API (real HTTP, simulated latency)</h2>
      <label className="field">
        Max latency: {maxLatency} ms (random between 100 and max, sent to the server as x-sim-latency)
        <input
          type="range"
          min={100}
          max={3000}
          step={100}
          value={maxLatency}
          onChange={(e) => {
            const max = Number(e.target.value);
            setMaxLatency(max);
            configureApi({ latency: [100, max] }); // event handler: talk to the external system directly
          }}
        />
      </label>
      <label className="row small">
        <input type="checkbox" checked={cancelStale} onChange={(e) => onCancelStaleChange(e.target.checked)} />
        Cancel stale requests (AbortController in cleanup)
      </label>
      <dl className="row small" style={{ gap: '1rem', margin: 0 }}>
        <Stat label="started" value={stats.started} />
        <Stat label="completed" value={stats.completed} />
        <Stat label="aborted" value={stats.aborted} />
        <Stat label="failed" value={stats.failed} />
      </dl>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="muted">{label}</dt>
      <dd style={{ margin: 0, fontWeight: 700 }}>{value}</dd>
    </div>
  );
}
