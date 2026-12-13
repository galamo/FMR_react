import { use, useActionState, useId, useOptimistic, useState } from 'react';
import { api, failNext } from '@shared/api';
import type { OrderNote } from '@shared/contracts/day2';
import { SubmitButton } from './SubmitButton';

type ShownNote = OrderNote & { sending?: true };

interface NoteFormState {
  error: string | null;
  /** The text to put back in the box after a failure. */
  text: string;
}

/**
 * useOptimistic: show the note NOW, marked "Sending…". The optimistic list exists only while the
 * Action runs; when it ends, React shows the real `notes` again:
 *   success → the real list now contains the saved note (exactly one copy)
 *   failure → the optimistic note simply disappears; we show an error and keep the text
 */
export function OrderNotes({ orderId, notesPromise }: { orderId: string; notesPromise: Promise<OrderNote[]> }) {
  const loaded = use(notesPromise);
  const [notes, setNotes] = useState<OrderNote[]>(loaded); // the ONE owner of the saved notes
  const [optimisticNotes, addOptimistic] = useOptimistic<ShownNote[], string>(notes, (current, text) => [
    ...current,
    { id: `temp-${current.length}`, orderId, text, createdAt: new Date().toISOString(), sending: true as const },
  ]);
  const [failNextNote, setFailNextNote] = useState(false);
  const id = useId();

  const [state, formAction] = useActionState(
    async (_prev: NoteFormState, formData: FormData): Promise<NoteFormState> => {
      const text = String(formData.get('text') ?? '').trim();
      if (!text) return { error: 'Write a note first', text };
      addOptimistic(text);
      try {
        const saved = await api.addOrderNote(orderId, text);
        setNotes((current) => [...current, saved]);
        return { error: null, text: '' };
      } catch (error) {
        return { error: `Could not add the note: ${error instanceof Error ? error.message : 'failed'}`, text };
      }
    },
    { error: null, text: '' },
  );

  return (
    <div className="stack">
      <ul className="list-plain" aria-label="Notes">
        {optimisticNotes.map((note) => (
          <li key={note.id} className={note.sending ? 'muted' : undefined}>
            {note.text}{' '}
            {note.sending ? (
              <span className="badge">
                <span className="spinner" /> Sending…
              </span>
            ) : (
              <span className="small muted">{new Date(note.createdAt).toLocaleString()}</span>
            )}
          </li>
        ))}
      </ul>
      <form
        action={formAction}
        className="row"
        onSubmit={() => {
          if (failNextNote) {
            failNext('POST /orders/:id/notes');
            setFailNextNote(false);
          }
        }}
      >
        <label className="field" htmlFor={`${id}-text`} style={{ flex: 1 }}>
          New note
          <input id={`${id}-text`} name="text" defaultValue={state.text} key={state.text} />
        </label>
        <SubmitButton pendingText="Adding…">Add note</SubmitButton>
      </form>
      <label className="row small">
        <input type="checkbox" checked={failNextNote} onChange={(e) => setFailNextNote(e.target.checked)} />
        Make the next note fail (watch it disappear)
      </label>
      {state.error && (
        <p role="alert" className="callout callout-danger">
          {state.error}
        </p>
      )}
    </div>
  );
}
