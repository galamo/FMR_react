import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Intro } from '@shared/ui/LabInfo';
import { LabShell, type LabRoute } from '@shared/ui/LabShell';
import { PasswordAttempts, PasswordAttemptsWithState } from './PasswordAttempts';
import { RefSignupForm, StateSignupForm } from './SignupForms';
import data from './data.json';

type AccountBank = typeof data.accountBank;



function Tradeoffs() {
  return (
    <section className="card stack" aria-label="Tradeoffs">
      <h2>Tradeoffs: ref vs state</h2>
      <table className="compare">
        <thead>
          <tr>
            <th scope="col" />
            <th scope="col">useRef (uncontrolled)</th>
            <th scope="col">useState (controlled)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Renders while typing</th>
            <td>None. The value lives in the DOM.</td>
            <td>One per keystroke, for the whole form.</td>
          </tr>
          <tr>
            <th scope="row">When errors show</th>
            <td>Only on Apply (read, validate, then <code>setErrors</code>).</td>
            <td>Any time: errors are derived from values every render.</td>
          </tr>
          <tr>
            <th scope="row">Live UI from the value</th>
            <td>Hard: strength meters, char counts, disabled buttons all need state anyway.</td>
            <td>Easy: anything can read <code>values</code> while rendering.</td>
          </tr>
          <tr>
            <th scope="row">Reset / prefill</th>
            <td>
              <code>form.reset()</code>, <code>defaultValue</code>, or writing <code>input.value</code> by hand.
            </td>
            <td>
              <code>setValues(...)</code>: one source of truth.
            </td>
          </tr>
          <tr>
            <th scope="row">Reading during render</th>
            <td>
              Not allowed: <code>ref.current</code> is not a snapshot, and changing it never updates the screen.
            </td>
            <td>Fine: state is the render snapshot.</td>
          </tr>
          <tr>
            <th scope="row">Good for</th>
            <td>Counters and IDs the UI does not show, timers, focus, big or simple forms submitted once.</td>
            <td>Values the UI shows or reacts to: live validation, dependent fields, previews.</td>
          </tr>
        </tbody>
      </table>
      <p className="muted">
        Rule of thumb: if changing it must change what the user sees, it is state. If it is bookkeeping for event handlers, it is a ref. Both forms
        still use state for the errors, because errors are shown.
      </p>
    </section>
  );
}

const routes: LabRoute[] = [
  {
    path: 'hidden-counter',
    label: 'Hidden counter: 3 wrong passwords',
    group: 'Example',
    render: () => (
      <>
        <Intro kind="info" title="A ref is a box React does not watch">
          <ul>
            <li>
              <code>attemptsRef.current += 1</code> updates the count but does not render. The screen does not know.
            </li>
            <li>
              Only when the third miss calls <code>setStatus('locked')</code> does React render and show the error.
            </li>
            <li>
              The right card keeps the counter in state: compare the render badges. Code: <code>src/PasswordAttempts.tsx</code>
            </li>
          </ul>
        </Intro>
        <div className="grid-2">
          <PasswordAttempts />
          <PasswordAttemptsWithState />
        </div>
      </>
    ),
  },
  {
    path: 'signup',
    label: 'Signup: ref + Apply vs state',
    group: 'Compare',
    render: () => (
      <>
        <Intro kind="info" title="Same Zod schema, two ways to hold the values">
          Left: uncontrolled inputs read through refs on <strong>Apply</strong>, errors only then. Right: controlled inputs in{' '}
          <code>useState</code>, errors live after blur. Fill both in and watch the render badges. Code: <code>src/SignupForms.tsx</code>,{' '}
          <code>src/signupSchema.ts</code>
        </Intro>
        <div className="grid-2">
          <RefSignupForm />
          <StateSignupForm />
        </div>
        <Tradeoffs />
      </>
    ),
  },
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell title="Lab 22 · useRef vs useState" subtitle="Values that render, values that don't, and forms built both ways" routes={routes} />
  </StrictMode>,
);
