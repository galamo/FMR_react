import { useState } from 'react';
import { PAGE_LOADED_AT } from './data';

/** Lives OUTSIDE the list/detail views. Shows whether a navigation kept the app alive. */
export function PageState() {
  const [note, setNote] = useState('');
  return (
    <div className="card row" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
      <span>
        Page loaded at <code className="count">{PAGE_LOADED_AT}</code>
      </span>
      <label className="row">
        Scratch note
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="type something, then navigate" />
      </label>
    </div>
  );
}
