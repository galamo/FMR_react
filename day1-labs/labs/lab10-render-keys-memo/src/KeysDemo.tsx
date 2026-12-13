import { useEffect, useState } from 'react';

type Item = { id: string; name: string };

const ITEMS: readonly Item[] = [
  { id: 'a', name: 'Alpha' },
  { id: 'b', name: 'Beta' },
  { id: 'c', name: 'Gamma' },
  { id: 'd', name: 'Delta' },
  { id: 'e', name: 'Epsilon' },
];

/**
 * Declared OUTSIDE KeysDemo, so its identity is stable and React can reuse it.
 * The note lives in this row's own state: which row keeps it depends on the key.
 */
function KeyedRow({ name, onMoveToTop }: { name: string; onMoveToTop: () => void }) {
  const [note, setNote] = useState('');
  return (
    <li className="row">
      <strong style={{ width: '5.5rem' }}>{name}</strong>
      <input aria-label={`Note for ${name}`} placeholder="note for this row" value={note} onChange={(e) => setNote(e.target.value)} />
      <button type="button" className="btn" onClick={onMoveToTop}>
        Move to top
      </button>
    </li>
  );
}

interface KeysDemoProps {
  /** Fixed key mode for the Without/With pages. Omit it to show the plan's checkbox. */
  mode?: 'index' | 'id';
}

export function KeysDemo({ mode }: KeysDemoProps) {
  const [items, setItems] = useState<Item[]>(() => [...ITEMS]);
  const [useIndexKey, setUseIndexKey] = useState(false);
  const indexKeys = mode ? mode === 'index' : useIndexKey;

  // Strict Mode (dev): React runs this, cleans it up, and runs it again. Look at the console once on load.
  useEffect(() => {
    console.log('keys effect');
    return () => console.log('keys cleanup');
  }, []);

  const moveToTop = (id: string) => setItems((prev) => [...prev.filter((i) => i.id === id), ...prev.filter((i) => i.id !== id)]);

  return (
    <section className="card stack" aria-label="Keys">
      <h2>Keys {mode && <span className={mode === 'index' ? 'badge badge-danger' : 'badge badge-success'}>key = {mode === 'index' ? 'index' : 'item.id'}</span>}</h2>
      {!mode && (
        <>
          <label className="row">
            <input type="checkbox" checked={useIndexKey} onChange={(e) => setUseIndexKey(e.target.checked)} />
            Use index as key
          </label>
          <p className="demo-note">Type in a row, then move it. With id keys the text follows the row. With index keys the text stays in the slot.</p>
        </>
      )}
      <ul className="list-plain">
        {items.map((item, index) => (
          <KeyedRow key={indexKeys ? index : item.id} name={item.name} onMoveToTop={() => moveToTop(item.id)} />
        ))}
      </ul>
    </section>
  );
}

/**
 * ❌ The row component is declared INSIDE the parent. Every render of the parent creates a
 * NEW component type, so React unmounts every row and mounts fresh ones: all notes are lost
 * on ANY parent update, even with perfect keys.
 */
export function InlineRowBug() {
  const [items, setItems] = useState<Item[]>(() => [...ITEMS]);

  function InlineRow({ name, onMoveToTop }: { name: string; onMoveToTop: () => void }) {
    const [note, setNote] = useState('');
    return (
      <li className="row">
        <strong style={{ width: '5.5rem' }}>{name}</strong>
        <input aria-label={`Note for ${name}`} placeholder="note for this row" value={note} onChange={(e) => setNote(e.target.value)} />
        <button type="button" className="btn" onClick={onMoveToTop}>
          Move to top
        </button>
      </li>
    );
  }

  const moveToTop = (id: string) => setItems((prev) => [...prev.filter((i) => i.id === id), ...prev.filter((i) => i.id !== id)]);

  return (
    <section className="card stack" aria-label="Row declared inside the parent">
      <h2>
        Row declared inside the parent <span className="badge badge-danger">remounts every render</span>
      </h2>
      <ul className="list-plain">
        {items.map((item) => (
          <InlineRow key={item.id} name={item.name} onMoveToTop={() => moveToTop(item.id)} />
        ))}
      </ul>
    </section>
  );
}
