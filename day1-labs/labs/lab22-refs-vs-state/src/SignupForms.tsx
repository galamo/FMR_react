import { useRef, useState, type FormEvent } from 'react';
import { Button } from '@shared/ui/Button';
import { Field } from '@shared/ui/Field';
import { emptySignup, signupFields, validateSignup, type SignupErrors, type SignupValues } from './signupSchema';
import { useRenderBadge } from './useRenderBadge';

/**
 * Signup with refs: inputs are uncontrolled, values live in the DOM.
 * We read them only when Apply is clicked, validate with Zod, and put the errors in state.
 * Typing never renders this component.
 */
export function RefSignupForm() {
  const inputs = useRef<Partial<Record<keyof SignupValues, HTMLInputElement | null>>>({});
  const [errors, setErrors] = useState<SignupErrors>({});
  const [saved, setSaved] = useState<string | null>(null);
  const renderBadge = useRenderBadge();

  function readValues(): SignupValues {
    const values = { ...emptySignup };
    for (const { name } of signupFields) values[name] = inputs.current[name]?.value ?? '';
    return values;
  }

  function handleApply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = readValues();
    const next = validateSignup(values);
    setErrors(next);

    const firstBad = signupFields.find((f) => next[f.name]);
    if (firstBad) {
      setSaved(null);
      inputs.current[firstBad.name]?.focus(); // refs are also the way to move focus
      return;
    }
    setSaved(values.email);
    event.currentTarget.reset(); // clears the uncontrolled inputs
  }

  return (
    <section className="card stack" aria-label="Signup with refs">
      <header className="card-header">
        <h2>
          Signup <span className="badge badge-success">useRef</span>
        </h2>
        <span className="badge">
          renders: <span ref={renderBadge} className="count">1</span>
        </span>
      </header>

      <form onSubmit={handleApply} noValidate className="stack">
        {signupFields.map((f) => (
          <Field key={f.name} label={f.label} error={errors[f.name]}>
            {(control) => (
              <input
                {...control}
                ref={(el) => {
                  inputs.current[f.name] = el;
                }}
                name={f.name}
                type={f.type}
                autoComplete={f.autoComplete}
                defaultValue=""
              />
            )}
          </Field>
        ))}
        <Button type="submit" variant="primary">
          Apply
        </Button>
      </form>

      {saved && <p className="callout callout-success">Signed up {saved}</p>}
      <p className="demo-note">Type in every field: the badge does not move. Click Apply: one render, all the errors at once.</p>
    </section>
  );
}

/**
 * Signup with state: every input is controlled.
 * Values are in React state, so errors can be derived on every render and shown live
 * (after a field is touched). Every keystroke renders the whole form.
 */
export function StateSignupForm() {
  const [values, setValues] = useState<SignupValues>(emptySignup);
  const [touched, setTouched] = useState<Partial<Record<keyof SignupValues, boolean>>>({});
  const [saved, setSaved] = useState<string | null>(null);
  const renderBadge = useRenderBadge();

  // Derived, not stored: recomputed every render from the current values.
  const errors = validateSignup(values);
  const isValid = Object.keys(errors).length === 0;

  function handleApply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTouched({ name: true, email: true, password: true, confirm: true });
    if (!isValid) return;
    setSaved(values.email);
    setValues(emptySignup);
    setTouched({});
  }

  return (
    <section className="card stack" aria-label="Signup with state">
      <header className="card-header">
        <h2>
          Signup <span className="badge badge-warning">useState</span>
        </h2>
        <span className="badge">
          renders: <span ref={renderBadge} className="count">1</span>
        </span>
      </header>

      <form onSubmit={handleApply} noValidate className="stack">
        {signupFields.map((f) => (
          <Field key={f.name} label={f.label} error={touched[f.name] ? errors[f.name] : undefined}>
            {(control) => (
              <input
                {...control}
                name={f.name}
                type={f.type}
                autoComplete={f.autoComplete}
                value={values[f.name]}
                onChange={(e) => {
                  setValues((v) => ({ ...v, [f.name]: e.target.value }));
                  setSaved(null);
                }}
                onBlur={() => setTouched((t) => ({ ...t, [f.name]: true }))}
              />
            )}
          </Field>
        ))}
        <Button type="submit" variant="primary" disabled={!isValid && Object.keys(touched).length === signupFields.length}>
          Apply
        </Button>
      </form>

      <p className="muted small">Password strength: {values.password.length === 0 ? '–' : values.password.length < 8 ? 'weak' : 'ok'}</p>
      {saved && <p className="callout callout-success">Signed up {saved}</p>}
      <p className="demo-note">Every keystroke renders. In exchange: live errors on blur, a live strength hint, and Apply disables itself.</p>
    </section>
  );
}
