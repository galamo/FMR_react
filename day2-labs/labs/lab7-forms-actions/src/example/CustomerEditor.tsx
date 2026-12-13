import { use, useActionState, useId, useState } from 'react';
import { failNext } from '@shared/api';
import { CUSTOMER_TIERS } from '@shared/contracts/day2';
import type { Customer } from '@shared/types';
import { createSaveCustomer, type CustomerFormState } from './saveCustomer';
import { SubmitButton } from './SubmitButton';

interface CustomerEditorProps {
  customerPromise: Promise<Customer>;
  onSaved: () => void;
}

/**
 * <form action={formAction}> + useActionState:
 *  - no onSubmit, no preventDefault, no `isSaving` state: React tracks the pending Action;
 *  - the fields are UNCONTROLLED. After an Action, React resets the form to its defaultValues,
 *    so we echo the submitted values back as defaultValue: a failed save keeps what you typed.
 */
export function CustomerEditor({ customerPromise, onSaved }: CustomerEditorProps) {
  const customer = use(customerPromise);
  const [save] = useState(() => createSaveCustomer(customer.id));
  const [state, formAction] = useActionState(async (prev: CustomerFormState, formData: FormData) => {
    const next = await save(prev, formData);
    if (next.status === 'saved') onSaved(); // tell the owner of the summary to load fresh data
    return next;
  }, { status: 'idle' } as CustomerFormState);
  const [failNextSave, setFailNextSave] = useState(false);
  const id = useId();

  const values = state.status === 'invalid' || state.status === 'error' ? state.values : state.status === 'saved' ? state.customer : customer;
  const errors = state.status === 'invalid' ? state.fieldErrors : {};
  const describedBy = (field: string) => (errors[field] ? `${id}-${field}-error` : undefined);

  return (
    <form
      action={formAction}
      className="stack"
      noValidate
      onSubmit={() => {
        if (failNextSave) {
          failNext('PATCH /customers/:id');
          setFailNextSave(false);
        }
      }}
    >
      <label className="field" htmlFor={`${id}-name`}>
        Name
        <input id={`${id}-name`} name="name" defaultValue={values.name} aria-invalid={Boolean(errors.name)} aria-describedby={describedBy('name')} />
      </label>
      {errors.name && (
        <p id={`${id}-name-error`} className="small" style={{ color: 'var(--danger)', margin: 0 }}>
          {errors.name}
        </p>
      )}

      <label className="field" htmlFor={`${id}-email`}>
        Email
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          defaultValue={values.email}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={describedBy('email')}
        />
      </label>
      {errors.email && (
        <p id={`${id}-email-error`} className="small" style={{ color: 'var(--danger)', margin: 0 }}>
          {errors.email}
        </p>
      )}

      <label className="field" htmlFor={`${id}-tier`}>
        Tier
        <select id={`${id}-tier`} name="tier" defaultValue={values.tier} aria-invalid={Boolean(errors.tier)} aria-describedby={describedBy('tier')}>
          {CUSTOMER_TIERS.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>

      {state.status === 'error' && (
        <p role="alert" className="callout callout-danger">
          Could not save: {state.message}. Your changes are still here; try again.
        </p>
      )}
      {state.status === 'saved' && (
        <p role="status" className="callout callout-success">
          Saved {state.customer.name}.
        </p>
      )}

      <div className="row">
        <SubmitButton>Save customer</SubmitButton>
        <label className="row small">
          <input type="checkbox" checked={failNextSave} onChange={(e) => setFailNextSave(e.target.checked)} />
          Make the next save fail
        </label>
      </div>
    </form>
  );
}
