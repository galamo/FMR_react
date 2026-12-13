import { useEffect, useRef, useState } from 'react';
import { NOTES, type NoteRow } from './data';

function NoteList({ rows }: { rows: readonly NoteRow[] }) {
  return (
    <ul>
      {rows.map((n) => (
        <li key={n.id}>
          {n.title} · {n.minutes} min
        </li>
      ))}
    </ul>
  );
}

/** ✅ Only the input is state. The visible rows and the total are computed during render. */
export function NotesFilter() {
  const [maxMinutes, setMaxMinutes] = useState('30');
  const max = Number(maxMinutes);
  const valid = maxMinutes.trim() !== '' && Number.isFinite(max);
  const visible = valid ? NOTES.filter((n) => n.minutes <= max) : [];
  const total = visible.reduce((sum, n) => sum + n.minutes, 0);

  return (
    <section className="card stack" aria-label="Local and derived">
      <h2>
        Local and derived <span className="badge badge-success">computed in render</span>
      </h2>
      <label className="field">
        Max minutes
        <input value={maxMinutes} onChange={(e) => setMaxMinutes(e.target.value)} style={{ width: '8rem' }} />
      </label>
      {valid ? <NoteList rows={visible} /> : <p>Enter a number.</p>}
      <p>
        Total minutes: <span className="count">{total}</span>
      </p>
      <RenderCount />
    </section>
  );
}

/**
 * ❌ Derived values copied into state and "synced" with an Effect.
 * Every keystroke renders twice: once with the old list, then again after the Effect.
 * Three pieces of state that can disagree, instead of one.
 */
export function NotesFilterSynced() {
  const [maxMinutes, setMaxMinutes] = useState('30');
  const [visible, setVisible] = useState<NoteRow[]>([]);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const max = Number(maxMinutes);
    const rows = maxMinutes.trim() !== '' && Number.isFinite(max) ? NOTES.filter((n) => n.minutes <= max) : [];
    /* eslint-disable react-hooks/set-state-in-effect -- the anti-pattern this page demonstrates */
    setVisible(rows);
    setTotal(rows.reduce((sum, n) => sum + n.minutes, 0));
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [maxMinutes]);

  return (
    <section className="card stack" aria-label="Derived state synced by an effect">
      <h2>
        Derived values in state <span className="badge badge-danger">synced by useEffect</span>
      </h2>
      <label className="field">
        Max minutes
        <input value={maxMinutes} onChange={(e) => setMaxMinutes(e.target.value)} style={{ width: '8rem' }} />
      </label>
      {visible.length > 0 ? <NoteList rows={visible} /> : <p>Enter a number.</p>}
      <p>
        Total minutes: <span className="count">{total}</span>
      </p>
      <RenderCount />
      <p className="demo-note">The first paint shows an empty list and total 0, then the Effect fixes it. Each keystroke costs two renders.</p>
    </section>
  );
}

function RenderCount() {
  const renders = useRef(0);
  // eslint-disable-next-line react-hooks/refs -- render counter for the demo
  renders.current += 1;
  // eslint-disable-next-line react-hooks/refs -- shown on purpose
  return <p className="small muted">Renders of this card: {renders.current}</p>;
}
