/**
 * Exercise 2: optimistic notes (stretch-safe).
 *
 * Today the note appears only after the server answers (900 ms), and the "Add" button can be
 * clicked again meanwhile. Make it feel instant, and honest when it fails:
 *
 * 1. useOptimistic over `notes`: the new note shows IMMEDIATELY, marked "Sending…".
 * 2. Submit through a form Action (<form action>), so addOptimistic runs inside a transition.
 * 3. On success, the real note replaces the optimistic one: exactly ONE copy, no "Sending…".
 * 4. On failure, the optimistic note disappears (automatic when the Action ends), an error shows
 *    in role="alert", and the text is put back in the input.
 * Done when: npm run test:lab7 -- ex2  passes.
 */
import { useState, type FormEvent } from 'react';
import { api } from '@shared/api';
import type { OrderNote } from '@shared/contracts/day2';

export function NotesPanel({ orderId, initialNotes }: { orderId: string; initialNotes: OrderNote[] }) {
  const [notes, setNotes] = useState(initialNotes);
  const [text, setText] = useState('');

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    const saved = await api.addOrderNote(orderId, text.trim()); // ❌ nothing on screen for 900 ms; errors are unhandled
    setNotes([...notes, saved]);
    setText('');
  }

  return (
    <div className="stack">
      <ul className="list-plain" aria-label="Notes">
        {notes.map((note) => (
          <li key={note.id}>{note.text}</li>
        ))}
      </ul>
      <form onSubmit={handleSubmit} className="row">
        <label className="field" style={{ flex: 1 }}>
          New note
          <input name="text" value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <button type="submit" className="btn btn-primary">
          Add
        </button>
      </form>
    </div>
  );
}
