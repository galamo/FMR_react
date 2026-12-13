import { useEffect, useState, useSyncExternalStore } from 'react';
import { NOTE_QUERIES } from '@shared/contracts/syllabus';
import { commitLog, type NoteQuery } from './api';
import { NotesPanel, NotesPanelCopy } from './NotesPanel';
import { useNotes, useNotesNaive } from './useNotes';

const LABEL: Record<NoteQuery, string> = { all: 'All', empty: 'Empty', broken: 'Broken', slow: 'Slow' };

function QueryButtons({ active, onPick }: { active: NoteQuery; onPick: (q: NoteQuery) => void }) {
  return (
    <div className="row">
      {NOTE_QUERIES.map((q) => (
        <button key={q} type="button" className={q === active ? 'btn btn-primary' : 'btn'} onClick={() => onPick(q)}>
          {LABEL[q]}
        </button>
      ))}
    </div>
  );
}

function CommitLog() {
  const commits = useSyncExternalStore(commitLog.subscribe, commitLog.getSnapshot);
  return (
    <section className="card stack" aria-label="Commit log">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h2>Commit log</h2>
        <button type="button" className="btn btn-ghost" onClick={commitLog.clear}>
          Clear
        </button>
      </div>
      <p className="small muted">Every query whose answer reached setData, in order. After “Slow, then All”, only “all” may appear last.</p>
      <ol className="small" style={{ fontFamily: 'ui-monospace, monospace' }}>
        {commits.map((c, i) => (
          <li key={i}>{c}</li>
        ))}
      </ol>
    </section>
  );
}

export function NotesPage({ variant }: { variant: 'naive' | 'owned' }) {
  const [request, setRequest] = useState<{ query: NoteQuery; run: number }>({ query: 'all', run: 0 });
  const pick = (query: NoteQuery) => setRequest((r) => ({ query, run: r.run + 1 }));
  useEffect(() => commitLog.clear(), []);

  return (
    <div className="grid-2" style={{ gridTemplateColumns: 'minmax(0, 2fr) minmax(240px, 1fr)', alignItems: 'start' }}>
      <section className="card stack" aria-label="Notes">
        <h2>Notes</h2>
        <QueryButtons active={request.query} onPick={pick} />
        <p className="small muted">Showing the answer for: {LABEL[request.query]}</p>
        {variant === 'owned' ? <OwnedPanel {...request} /> : <NaivePanel {...request} />}
      </section>
      <CommitLog />
    </div>
  );
}

function OwnedPanel({ query, run }: { query: NoteQuery; run: number }) {
  const state = useNotes(query, run);
  return <NotesPanel {...state} />;
}

function NaivePanel({ query, run }: { query: NoteQuery; run: number }) {
  const state = useNotesNaive(query, run);
  return <NotesPanelCopy {...state} />;
}
