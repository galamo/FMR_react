import { useState, useSyncExternalStore } from 'react';
import { Button } from '@shared/ui/Button';
import { clearLog, getLogSnapshot, subscribeToLog, type Phase } from './renderLogStore';

const PHASE_STYLE: Record<Phase, { color: string; label: string }> = {
  render: { color: 'var(--primary)', label: 'render' },
  'layout effect': { color: 'var(--warning)', label: 'layout' },
  effect: { color: 'var(--success)', label: 'effect' },
  mount: { color: 'var(--success)', label: 'mount' },
  unmount: { color: 'var(--danger)', label: 'unmount' },
  note: { color: 'var(--text)', label: 'action' },
};

/**
 * On-screen log of the update pipeline. Reads the store with
 * useSyncExternalStore (covered properly on Day 2). It does not log itself.
 */
export function RenderTimeline() {
  const entries = useSyncExternalStore(subscribeToLog, getLogSnapshot);
  const [hideEffects, setHideEffects] = useState(false);
  const visible = hideEffects ? entries.filter((e) => e.phase === 'render' || e.phase === 'note') : entries;

  return (
    <aside className="card" aria-label="Render timeline" style={{ position: 'sticky', top: '1rem' }}>
      <header className="card-header">
        <h2>Render timeline</h2>
        <div className="card-actions">
          <label className="row small">
            <input type="checkbox" checked={hideEffects} onChange={(e) => setHideEffects(e.target.checked)} />
            renders only
          </label>
          <Button onClick={clearLog}>Clear</Button>
        </div>
      </header>
      <ol
        className="list-plain small"
        style={{ maxHeight: '70vh', overflowY: 'auto', fontFamily: 'ui-monospace, monospace', gap: '0.15rem' }}
      >
        {visible.length === 0 && <li className="muted">Interact with the board to see renders…</li>}
        {visible
          .slice()
          .reverse()
          .map((entry) => (
            <li
              key={entry.id}
              style={{
                borderTop: entry.phase === 'note' ? '1px solid var(--border)' : undefined,
                paddingTop: entry.phase === 'note' ? '0.3rem' : undefined,
                fontWeight: entry.phase === 'note' ? 700 : 400,
              }}
            >
              <span className="muted">{String(entry.at).padStart(6, ' ')}ms </span>
              <span style={{ color: PHASE_STYLE[entry.phase].color }}>{PHASE_STYLE[entry.phase].label.padEnd(7, ' ')}</span>{' '}
              {entry.component} {entry.detail && <span className="muted">{entry.detail}</span>}
            </li>
          ))}
      </ol>
    </aside>
  );
}
