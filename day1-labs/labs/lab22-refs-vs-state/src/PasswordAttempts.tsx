import { useRef, useState, type FormEvent } from 'react';
import { Button } from '@shared/ui/Button';
import { useRenderBadge } from './useRenderBadge';

const SECRET = 'react19';
const MAX_ATTEMPTS = 3;

/**
 * A password form that counts wrong attempts in a ref.
 *
 * - `attemptsRef` is the hidden counter: changing it does NOT re-render the component.
 * - `passwordRef` reads the input value only on submit (uncontrolled input).
 * - `status` is the only state: it changes only when the screen must change
 *   (locked after 3 tries, or success).
 */
export function PasswordAttempts() {
  const attemptsRef = useRef(0);
  const passwordRef = useRef<HTMLInputElement>(null);
  const peekRef = useRef<HTMLElement>(null);
  const renderBadge = useRenderBadge();

  const [status, setStatus] = useState<'idle' | 'wrong' | 'locked' | 'ok'>('idle');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = passwordRef.current;
    if (!input) return;

    if (input.value === SECRET) {
      setStatus('ok');
      return;
    }

    attemptsRef.current += 1; // no re-render happens here
    input.value = '';
    input.focus();

    if (attemptsRef.current >= MAX_ATTEMPTS) {
      setStatus('locked'); // now the UI must change: this is the render
    } else if (status !== 'wrong') {
      setStatus('wrong'); // renders once on the first miss; the same value later is skipped by React
    }
  }

  /** Show the ref's value by writing to the DOM, not by setting state. */
  function peek() {
    if (peekRef.current) peekRef.current.textContent = `attemptsRef.current = ${attemptsRef.current}`;
  }

  function reset() {
    attemptsRef.current = 0;
    if (peekRef.current) peekRef.current.textContent = '';
    setStatus('idle');
  }

  const locked = status === 'locked';

  return (
    <section className="card stack" aria-label="Password attempts">
      <header className="card-header">
        <h2>
          Admin login <span className="badge badge-success">useRef counter</span>
        </h2>
        <span className="badge">
          renders: <span ref={renderBadge} className="count">1</span>
        </span>
      </header>

      <form onSubmit={handleSubmit} className="row" style={{ alignItems: 'end' }}>
        <label className="field" style={{ flex: 1 }}>
          Password
          <input ref={passwordRef} type="password" name="password" autoComplete="off" disabled={locked || status === 'ok'} />
        </label>
        <Button type="submit" variant="primary" disabled={locked || status === 'ok'}>
          Log in
        </Button>
      </form>

      {status === 'wrong' && <p className="callout callout-info">Wrong password. Try again.</p>}
      {locked && (
        <p role="alert" className="callout callout-danger">
          Locked: the button was clicked {MAX_ATTEMPTS} times with a wrong password.
        </p>
      )}
      {status === 'ok' && <p className="callout callout-success">Welcome in.</p>}

      <div className="row">
        <Button onClick={peek}>Peek at the ref</Button>
        <Button variant="ghost" onClick={reset}>
          Reset
        </Button>
        <code ref={peekRef} />
      </div>

      <p className="demo-note">
        Type anything wrong and click <strong>Log in</strong>. The render badge goes up on the first miss (the message appears), then stays still on
        the second miss even though the counter moved. <strong>Peek</strong> proves it. The third miss sets state and renders the lock. The password
        is <code>{SECRET}</code>.
      </p>
    </section>
  );
}

/** The same form with the counter in state: every wrong click is a render. */
export function PasswordAttemptsWithState() {
  const [attempts, setAttempts] = useState(0);
  const [password, setPassword] = useState('');
  const renderBadge = useRenderBadge();
  const locked = attempts >= MAX_ATTEMPTS;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password === SECRET) return;
    setAttempts((n) => n + 1);
    setPassword('');
  }

  return (
    <section className="card stack" aria-label="Password attempts with state">
      <header className="card-header">
        <h2>
          Admin login <span className="badge badge-warning">useState counter</span>
        </h2>
        <span className="badge">
          renders: <span ref={renderBadge} className="count">1</span>
        </span>
      </header>

      <form onSubmit={handleSubmit} className="row" style={{ alignItems: 'end' }}>
        <label className="field" style={{ flex: 1 }}>
          Password
          <input type="password" autoComplete="off" value={password} onChange={(e) => setPassword(e.target.value)} disabled={locked} />
        </label>
        <Button type="submit" variant="primary" disabled={locked}>
          Log in
        </Button>
      </form>

      <p className="muted">Attempts: {attempts} (shown because it is state)</p>
      {locked && (
        <p role="alert" className="callout callout-danger">
          Locked after {MAX_ATTEMPTS} wrong attempts.
        </p>
      )}
      <Button variant="ghost" onClick={() => setAttempts(0)}>
        Reset
      </Button>

      <p className="demo-note">Controlled input + state counter: every keystroke and every click renders. Watch the badge.</p>
    </section>
  );
}
