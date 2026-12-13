import { useEffect, useState, useSyncExternalStore } from 'react';
import { tickLog } from './tickLog';

/**
 * ❌ Leaking interval: no cleanup, and deps [] while reading `interval` from the FIRST render.
 *  - Changing the input never retimes it (stale closure).
 *  - Unmounting does not stop it: it keeps logging "bad tick" forever.
 *  - In Strict Mode (dev) the effect runs twice on mount, so there are TWO intervals.
 */
export function TickBad({ interval }: { interval: number }) {
  const [ticks, setTicks] = useState(0);
  useEffect(() => {
    setInterval(() => {
      setTicks((t) => t + 1);
      tickLog.add(`bad tick (every ${interval} ms)`);
    }, interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the bug on purpose: `interval` is read once
  }, []);
  return (
    <section className="card stack" aria-label="Leaking interval">
      <h2>Leaking interval</h2>
      <p>
        Ticks: <span className="count">{ticks}</span>
      </p>
    </section>
  );
}

/** ✅ Cleaned interval: clears in cleanup and lists `interval` in the deps, so it retimes. */
export function TickGood({ interval }: { interval: number }) {
  const [ticks, setTicks] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setTicks((t) => t + 1);
      tickLog.add(`good tick (every ${interval} ms)`);
    }, interval);
    return () => clearInterval(id);
  }, [interval]);
  return (
    <section className="card stack" aria-label="Cleaned interval">
      <h2>Cleaned interval</h2>
      <p>
        Ticks: <span className="count">{ticks}</span>
      </p>
    </section>
  );
}

export function TicksSection({ show }: { show: 'bad' | 'good' | 'both' }) {
  const [interval, setIntervalMs] = useState(1000);
  const [mounted, setMounted] = useState(true);
  const log = useSyncExternalStore(tickLog.subscribe, tickLog.getSnapshot);

  return (
    <section className="card stack" aria-label="Stale listener">
      <h2>Stale listener (intervals)</h2>
      <div className="row" style={{ alignItems: 'end' }}>
        <label className="field">
          Interval ms
          <input type="number" min={200} step={500} value={interval} onChange={(e) => setIntervalMs(Number(e.target.value) || 1000)} style={{ width: '8rem' }} />
        </label>
        <button type="button" className="btn" onClick={() => setMounted((m) => !m)}>
          {mounted ? 'Unmount ticks' : 'Mount ticks'}
        </button>
        <button type="button" className="btn btn-ghost" onClick={tickLog.clear}>
          Clear log
        </button>
      </div>
      {mounted && (
        <div className="grid-2">
          {show !== 'good' && <TickBad interval={interval} />}
          {show !== 'bad' && <TickGood interval={interval} />}
        </div>
      )}
      <div>
        <h3>Tick log (also in the console)</h3>
        <ol className="list-plain small" style={{ fontFamily: 'ui-monospace, monospace' }}>
          {log.map((line, i) => (
            <li key={i} style={{ color: line.includes('bad') ? 'var(--danger)' : 'var(--success)' }}>
              {line}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
