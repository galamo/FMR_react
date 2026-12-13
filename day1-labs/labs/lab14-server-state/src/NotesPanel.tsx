import { useEffect, useState } from 'react';
import type { Note } from './api';

interface PanelProps {
  data: Note[] | null;
  loading: boolean;
  error: string | null;
}

/** ✅ Renders straight from the hook. Exactly one of: loading, error, empty, list, nothing. */
export function NotesPanel({ data, loading, error }: PanelProps) {
  if (loading) return <p>Loading…</p>;
  if (error) return <p className="callout callout-danger">Error: {error}</p>;
  if (data === null) return null; // first frame only
  if (data.length === 0) return <p>No notes.</p>;
  return (
    <ul>
      {data.map((n) => (
        <li key={n.id}>{n.title}</li>
      ))}
    </ul>
  );
}

/** ❌ Copies the notes into its own state and shows everything it has, all at once. */
export function NotesPanelCopy({ data, loading, error }: PanelProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the second copy this page warns about
    if (data) setNotes(data);
  }, [data]);

  return (
    <div className="stack">
      {loading && <p>Loading…</p>}
      {error && <p className="callout callout-danger">Error: {error}</p>}
      {notes.length === 0 && !loading && !error && <p>No notes.</p>}
      <ul>
        {notes.map((n) => (
          <li key={n.id}>{n.title}</li>
        ))}
      </ul>
    </div>
  );
}
