import { useState, type FormEvent } from 'react';
import { readField } from './field';
import { NameList } from './NameList';
import { StatusBanner } from './StatusBanner';
import type { Account, City, Draft, RequestState, User } from './types';
import { userSchema } from './userSchema';

const STATUS_OPTIONS = [
  { label: 'Idle', state: { status: 'idle' } },
  { label: 'Loading', state: { status: 'loading' } },
  { label: 'Error', state: { status: 'error', message: 'Network' } },
] satisfies readonly { label: string; state: RequestState }[];

const users: User[] = [
  { id: 'u1', name: 'Ada', role: 'admin' },
  { id: 'u2', name: 'Bea', role: 'member' },
];
const cities: City[] = [
  { id: 'c1', name: 'Lisbon' },
  { id: 'c2', name: 'Oslo' },
];
const ada: User = { id: 'u1', name: 'Ada', role: 'admin' };
const FIELDS = ['id', 'name', 'role'] as const;

export function TypedPage() {
  const [statusIndex, setStatusIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [published, setPublished] = useState<Account>({ name: 'Ada', email: 'ada@example.com' });
  const [draft, setDraft] = useState<Draft>({ email: 'ada@school.com' });
  const [result, setResult] = useState<{ ok: true; name: string } | { ok: false; issues: { path: string; message: string }[] } | null>(null);

  const check = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const parsed = userSchema.safeParse({ name: String(data.get('name') ?? ''), email: String(data.get('email') ?? '') });
    if (parsed.success) setResult({ ok: true, name: parsed.data.name });
    else setResult({ ok: false, issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })) });
  };

  return (
    <div className="grid-2" style={{ alignItems: 'start' }}>
      <section className="card stack" aria-label="Widget">
        <h2>Widget</h2>
        <label className="field">
          Status
          <select value={statusIndex} onChange={(e) => setStatusIndex(Number(e.target.value))}>
            {STATUS_OPTIONS.map((o, i) => (
              <option key={o.label} value={i}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <StatusBanner state={STATUS_OPTIONS[statusIndex]!.state} />
        <p className="demo-note">Only three states exist. “Error without a message” or “idle with a message” cannot be written.</p>
      </section>

      <section className="card stack" aria-label="Generic list">
        <h2>Generic list</h2>
        <div className="grid-2">
          <div>
            <h3>Users</h3>
            <NameList items={users} />
          </div>
          <div>
            <h3>Cities</h3>
            <NameList items={cities} />
          </div>
        </div>
        <p className="demo-note">
          One <code>NameList&lt;T&gt;</code>, two types. Passing items without <code>name</code> is a compile error.
        </p>
      </section>

      <section className="card stack" aria-label="Field picker">
        <h2>Field picker</h2>
        <div className="row">
          {FIELDS.map((key) => (
            <button key={key} type="button" className="btn" onClick={() => setPicked(`Picked ${key}: ${readField(ada, key)}`)}>
              Read {key}
            </button>
          ))}
        </div>
        {picked && <p>{picked}</p>}
        <p className="demo-note">
          <code>readField&lt;T, K extends keyof T&gt;</code>: <code>'rol'</code> would not compile, and <code>role</code> comes back as{' '}
          <code>'admin' | 'member'</code>.
        </p>
      </section>

      <section className="card stack" aria-label="Draft versus published">
        <h2>Draft versus published</h2>
        <p>
          Published: {published.name} · {published.email}
        </p>
        <p>Draft keys: {Object.keys(draft).join(', ') || '(none)'}</p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setPublished((p) => ({ ...p, ...draft }));
            setDraft({});
          }}
        >
          Publish draft
        </button>
        <p className="demo-note">
          The draft is one <code>Partial&lt;Account&gt;</code>: only the changed fields, not a second full account.
        </p>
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
        {result?.ok && <p className="callout callout-success">Valid user: {result.name}</p>}
        {result && !result.ok && (
          <ul className="callout callout-danger" aria-label="Validation issues">
            {result.issues.map((i) => (
              <li key={i.path + i.message}>
                <code>{i.path}</code>: {i.message}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
