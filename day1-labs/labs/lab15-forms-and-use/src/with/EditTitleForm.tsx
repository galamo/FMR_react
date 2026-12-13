import { useActionState } from 'react';
import { z } from 'zod';
import { saveTitleOnServer } from '../api';
import { SubmitButton } from './SubmitButton';

type SaveResult = { ok: true; title: string } | { ok: false; error: string } | null;

const titleSchema = z.string().min(2);

/** The action: receives the previous state and the FormData, returns the next state. */
async function saveTitle(_prev: SaveResult, formData: FormData): Promise<SaveResult> {
  const title = String(formData.get('title') ?? '').trim();
  if (!titleSchema.safeParse(title).success) return { ok: false as const, error: 'Title must be at least 2 characters' };
  try {
    const saved = await saveTitleOnServer(title);
    return { ok: true as const, title: saved.title };
  } catch (error) {
    return { ok: false as const, error: error instanceof Error ? error.message : 'Save failed' };
  }
}

export function EditTitleForm() {
  const [state, formAction] = useActionState(saveTitle, null);

  return (
    <section className="card stack" aria-label="Edit title">
      <h2>
        Edit title <span className="badge badge-success">useActionState + useFormStatus</span>
      </h2>
      <form action={formAction} className="row" style={{ alignItems: 'end' }}>
        <label className="field" style={{ flex: 1 }}>
          Title
          <input name="title" defaultValue="Hello" />
        </label>
        <SubmitButton />
      </form>
      {state?.ok === true && <p className="callout callout-success">Saved: {state.title}</p>}
      {state?.ok === false && (
        <p role="alert" className="callout callout-danger">
          {state.error}
        </p>
      )}
      <p className="demo-note">Try “A” (instant Zod error), “Notes” (Saving… then Saved), “fail” (Saving… then Save failed).</p>
    </section>
  );
}
