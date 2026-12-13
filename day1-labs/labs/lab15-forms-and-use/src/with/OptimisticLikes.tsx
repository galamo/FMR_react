import { startTransition, useOptimistic, useState } from 'react';
import { addLike, type Like } from '../api';

type ShownLike = Like & { pending?: boolean };

export function OptimisticLikes() {
  const [likes, setLikes] = useState<Like[]>([
    { id: '1', text: 'Alpha' },
    { id: '2', text: 'Beta' },
  ]);
  const [error, setError] = useState<string | null>(null);
  const [optimisticLikes, addOptimistic] = useOptimistic<ShownLike[], string>(likes, (current, text) => [
    ...current,
    { id: 'opt-' + text, text, pending: true },
  ]);

  // A form action runs inside a transition: the optimistic row lives until it finishes.
  const submit = async (formData: FormData) => {
    const text = String(formData.get('like') ?? '').trim();
    if (!text) return;
    setError(null);
    addOptimistic(text); // shows immediately
    try {
      const saved = await addLike(text);
      startTransition(() => setLikes((prev) => [...prev, saved])); // the real row replaces the optimistic one
    } catch {
      startTransition(() => setError('Could not add')); // the optimistic row disappears on its own
    }
  };

  return (
    <section className="card stack" aria-label="Optimistic likes">
      <h2>
        Optimistic likes <span className="badge badge-success">useOptimistic</span>
      </h2>
      <form action={submit} className="row" style={{ alignItems: 'end' }}>
        <label className="field" style={{ flex: 1 }}>
          Like
          <input name="like" />
        </label>
        <button type="submit" className="btn btn-primary">
          Add
        </button>
      </form>
      <ul>
        {optimisticLikes.map((like) => (
          <li key={like.id} style={like.pending ? { fontStyle: 'italic', opacity: 0.7 } : undefined}>
            {like.text} {like.pending && <span className="small muted">(sending…)</span>}
          </li>
        ))}
      </ul>
      {error && (
        <p role="alert" className="callout callout-danger">
          {error}
        </p>
      )}
      <p className="demo-note">“Gamma”: italic at once, then normal. “nope”: italic, then removed + “Could not add”.</p>
    </section>
  );
}
