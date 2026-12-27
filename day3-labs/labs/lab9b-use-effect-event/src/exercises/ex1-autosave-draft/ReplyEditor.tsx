import { useEffect, useState } from 'react';
import { Card } from '@shared/ui/Card';

export const AUTOSAVE_MS = 5000;

export interface Draft {
  orderId: string;
  text: string;
  internal: boolean;
}

export function ReplyEditor({ orderId, onSave }: { orderId: string; onSave: (draft: Draft) => void }) {
  const [text, setText] = useState('');
  const [internal, setInternal] = useState(false);

  // TODO: every keystroke restarts the timer, so nothing is saved while the agent is typing.
  // Removing text from the deps is not a fix either: then it saves an old draft.
  useEffect(() => {
    const timer = setInterval(() => onSave({ orderId, text, internal }), AUTOSAVE_MS);
    return () => clearInterval(timer);
  }, [orderId, text, internal, onSave]);

  return (
    <Card title={`Reply · ${orderId}`}>
      <div className="stack">
        <label className="stack">
          Message
          <textarea rows={4} value={text} onChange={(event) => setText(event.target.value)} />
        </label>
        <label className="row">
          <input type="checkbox" checked={internal} onChange={(event) => setInternal(event.target.checked)} />
          Internal note
        </label>
      </div>
    </Card>
  );
}
