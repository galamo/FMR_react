'use client';

import { useActionState } from 'react';
import { Button } from '@shared/ui/Button';
import { addNote } from '../server/actions';

export function AddNoteForm() {
  // addNote looks like a local function. React sends the call to the server.
  const [state, action, pending] = useActionState(addNote, {});

  return (
    <form action={action} className="stack">
      <label className="stack">
        New note
        <input name="text" />
      </label>
      {state.error && <p role="alert">{state.error}</p>}
      <div>
        <Button type="submit" variant="primary" disabled={pending}>
          {pending ? 'Saving on the server…' : 'Add note'}
        </Button>
      </div>
    </form>
  );
}
