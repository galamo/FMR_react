import { useActionState, useEffect, useState, type FormEvent } from 'react';
import { useFormStatus } from 'react-dom';
import { addLike, fetchUser, saveTitleOnServer, type Like, type ProfileUser } from '../api';

/**
 * ❌ useFormStatus called in the SAME component that renders the <form>.
 * It reads the status of a PARENT form, and there is none: `pending` is always false.
 * The button never says "Saving…" and never disables: you can submit three times.
 */
export function EditTitleFormWrongStatus() {
  const [state, formAction] = useActionState(async (_prev: string | null, formData: FormData) => {
    const title = String(formData.get('title') ?? '').trim();
    try {
      const saved = await saveTitleOnServer(title);
      return `Saved: ${saved.title}`;
    } catch (error) {
      return error instanceof Error ? error.message : 'Save failed';
    }
  }, null);
  const { pending } = useFormStatus(); // ❌ always false here

  return (
    <section className="card stack" aria-label="Edit title (wrong status)">
      <h2>
        Edit title <span className="badge badge-danger">useFormStatus in the wrong component</span>
      </h2>
      <form action={formAction} className="row" style={{ alignItems: 'end' }}>
        <label className="field" style={{ flex: 1 }}>
          Title
          <input name="title" defaultValue="Hello" />
        </label>
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? 'Saving…' : 'Save'}
        </button>
      </form>
      {state && <p className={state.startsWith('Saved') ? 'callout callout-success' : 'callout callout-danger'}>{state}</p>}
      <p className="demo-note">No validation either: “A” is sent to the server and “saved”.</p>
    </section>
  );
}

/** ❌ Pessimistic: nothing appears until the server answers (800 ms), and the pending flag is hand-made. */
export function WaitingLikes() {
  const [likes, setLikes] = useState<Like[]>([
    { id: '1', text: 'Alpha' },
    { id: '2', text: 'Beta' },
  ]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = text.trim();
    if (!value) return;
    setSending(true);
    try {
      const saved = await addLike(value);
      setLikes((prev) => [...prev, saved]);
      setText('');
    } catch {
      // silently ignored: the user never learns it failed
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="card stack" aria-label="Likes (waiting)">
      <h2>
        Likes <span className="badge badge-danger">wait for the server</span>
      </h2>
      <form onSubmit={submit} className="row" style={{ alignItems: 'end' }}>
        <label className="field" style={{ flex: 1 }}>
          Like
          <input value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <button type="submit" className="btn btn-primary">
          {sending ? 'Adding…' : 'Add'}
        </button>
      </form>
      <ul>
        {likes.map((like) => (
          <li key={like.id}>{like.text}</li>
        ))}
      </ul>
      <p className="demo-note">“Gamma” appears only after 800 ms. “nope” fails silently.</p>
    </section>
  );
}

function UserNameEffect() {
  const [user, setUser] = useState<ProfileUser | null>(null);
  useEffect(() => {
    let isMounted = true;
    fetchUser().then((u) => isMounted && setUser(u));
    return () => {
      isMounted = false;
    };
  }, []);
  return user ? <p className="big-number">{user.name}</p> : <p>Loading user…</p>;
}

/** ❌ Fetch on mount: every remount fetches again and waits again. */
export function UserSectionEffect() {
  const [show, setShow] = useState(true);
  return (
    <section className="card stack" aria-label="User (useEffect)">
      <h2>
        User <span className="badge badge-danger">fetch in useEffect</span>
      </h2>
      <label className="row">
        <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} />
        Show user
      </label>
      {show && <UserNameEffect />}
      <p className="demo-note">Uncheck and check again: “Loading user…” for another 500 ms, and a new request in the Network tab.</p>
    </section>
  );
}
