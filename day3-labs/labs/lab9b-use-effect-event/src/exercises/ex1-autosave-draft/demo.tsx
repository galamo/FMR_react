import { useState } from 'react';
import { ReplyEditor, type Draft } from './ReplyEditor';

export default function Ex1Demo() {
  const [saves, setSaves] = useState<Draft[]>([]);
  return (
    <>
      <ReplyEditor orderId="ORD-2043" onSave={(draft) => setSaves((list) => [draft, ...list].slice(0, 5))} />
      <p className="small muted">Type without stopping for more than 5 seconds. A save should appear every 5 seconds.</p>
      <ol className="small">
        {saves.map((draft, i) => (
          <li key={saves.length - i}>
            Saved {draft.internal ? 'note' : 'reply'}: “{draft.text}”
          </li>
        ))}
      </ol>
    </>
  );
}
