import { useState, type FormEvent } from 'react';

/**
 * ❌ The same widgets with "JavaScript-shaped" types. Everything compiles; the bugs show at runtime.
 */

// One object with optional fields instead of a union: impossible states are representable.
type LooseState = { status: string; message?: string };

function LooseBanner({ state }: { state: LooseState }) {
  if (state.status === 'error') return <p className="callout callout-danger">Failed: {String(state.message)}</p>;
  if (state.status === 'loading') return <p className="callout callout-info">Loading…</p>;
  return <p className="callout callout-info">Waiting</p>; // 'eror' (typo) silently lands here
}

const OPTIONS: { label: string; state: LooseState }[] = [
  { label: 'Idle', state: { status: 'idle' } },
  { label: 'Loading', state: { status: 'loading' } },
  { label: 'Error', state: { status: 'error', message: 'Network' } },
  { label: 'Error (no message)', state: { status: 'error' } },
  { label: 'Error (typo: "eror")', state: { status: 'eror', message: 'Network' } },
];

// Not generic: it only knows "objects", so `name` may be missing and nobody notices.
function LooseNameList({ items }: { items: { id?: string; name?: string }[] }) {
  return (
    <ul>
      {items.map((item, i) => (
        <li key={item.id ?? i}>{item.name ?? '(no name)'}</li>
      ))}
    </ul>
  );
}

// `key: string` accepts typos; the result is `unknown`.
function readFieldLoose(obj: Record<string, unknown>, key: string): unknown {
  return obj[key];
}

const ada = { id: 'u1', name: 'Ada', role: 'admin' };

export function LoosePage() {
  const [statusIndex, setStatusIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  // Two full copies of the account: which fields did the user actually change?
  const [published, setPublished] = useState({ name: 'Ada', email: 'ada@example.com' });
  const [draft] = useState({ name: '', email: 'ada@school.com' });
  const [valid, setValid] = useState<string | null>(null);

  const check = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    // "Trust me": a cast instead of validation.
    const user = { name: data.get('name'), email: data.get('email') } as { name: string; email: string };
    setValid(user.name);
  };

  return (
    <div className="grid-2" style={{ alignItems: 'start' }}>
      <section className="card stack" aria-label="Widget">
        <h2>Widget</h2>
        <label className="field">
          Status
          <select value={statusIndex} onChange={(e) => setStatusIndex(Number(e.target.value))}>
            {OPTIONS.map((o, i) => (
              <option key={o.label} value={i}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <LooseBanner state={OPTIONS[statusIndex]!.state} />
        <p className="demo-note">Try “Error (no message)” → “Failed: undefined”, and the typo → “Waiting”. Both compiled fine.</p>
      </section>

      <section className="card stack" aria-label="List">
        <h2>Non-generic list</h2>
        <LooseNameList items={[{ id: 'u1', name: 'Ada' }, { id: 'c1' } /* forgot the name */]} />
      </section>

      <section className="card stack" aria-label="Field picker">
        <h2>Field picker</h2>
        <div className="row">
          {['id', 'name', 'rol'].map((key) => (
            <button key={key} type="button" className="btn" onClick={() => setPicked(`Picked ${key}: ${String(readFieldLoose(ada, key))}`)}>
              Read {key}
            </button>
          ))}
        </div>
        {picked && <p>{picked}</p>}
        <p className="demo-note">“Read rol” is a typo the compiler accepted: it shows undefined.</p>
      </section>

      <section className="card stack" aria-label="Draft">
        <h2>Draft versus published</h2>
        <p>
          Published: {published.name || '(empty!)'} · {published.email}
        </p>
        <button type="button" className="btn btn-primary" onClick={() => setPublished({ ...published, ...draft })}>
          Publish draft
        </button>
        <p className="demo-note">The draft is a full copy with an empty name, so publishing wipes the name.</p>
      </section>

      <section className="card stack" aria-label="Validate">
        <h2>Validate</h2>
        <form className="stack" onSubmit={check} aria-label="Create user">
          <label className="field">
            Name
            <input name="name" />
          </label>
          <label className="field">
            Email
            <input name="email" />
          </label>
          <button type="submit" className="btn btn-primary">
            Check
          </button>
        </form>
        {valid !== null && <p className="callout callout-success">Valid user: {valid || '(empty)'}</p>}
        <p className="demo-note">Name “A” and email “nope” are “valid”: a type assertion checks nothing at runtime.</p>
      </section>
    </div>
  );
}
