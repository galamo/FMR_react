import { useRef, useState } from 'react';

/** ✅ Uncontrolled: the DOM keeps the value. React reads it on blur and on click only. */
export function UncontrolledTitle() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  return (
    <section className="card stack" aria-label="Uncontrolled">
      <h2>
        Uncontrolled <span className="badge badge-success">ref + onBlur</span>
      </h2>
      <label className="field">
        Title
        <input
          ref={inputRef}
          onBlur={(e) => setError(e.currentTarget.value.trim().length < 4 ? 'Title is too short' : null)}
          aria-invalid={error ? true : undefined}
        />
      </label>
      {error && <small className="field-error" style={{ color: 'var(--danger)' }}>{error}</small>}
      <button type="button" className="btn" onClick={() => setSaved(inputRef.current?.value ?? '')}>
        Read title
      </button>
      {saved !== null && <p>Saved: {saved}</p>}
      <p className="demo-note">Typing does not render this component. The error appears when you leave the field.</p>
    </section>
  );
}

/** ❌ For comparison: controlled + validating on every keystroke. Renders per key, nags while typing. */
export function ControlledTitleEager() {
  const [title, setTitle] = useState('');
  const [saved, setSaved] = useState<string | null>(null);
  const error = title.trim().length < 4 ? 'Title is too short' : null;

  return (
    <section className="card stack" aria-label="Controlled, validated on every keystroke">
      <h2>
        Controlled, validated on every key <span className="badge badge-danger">nags while typing</span>
      </h2>
      <label className="field">
        Title
        <input value={title} onChange={(e) => setTitle(e.target.value)} aria-invalid={error ? true : undefined} />
      </label>
      {error && <small style={{ color: 'var(--danger)' }}>{error}</small>}
      <button type="button" className="btn" onClick={() => setSaved(title)}>
        Read title
      </button>
      {saved !== null && <p>Saved: {saved}</p>}
      <p className="demo-note">The error shows before the user even finished the first word, and every key re-renders the component.</p>
    </section>
  );
}
