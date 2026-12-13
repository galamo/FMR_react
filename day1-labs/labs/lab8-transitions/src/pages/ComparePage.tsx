import { Card } from '@shared/ui/Card';

const ROWS: readonly { aspect: string; deferred: string; transition: string }[] = [
  {
    aspect: 'What you wrap',
    deferred: 'A VALUE: const late = useDeferredValue(value)',
    transition: 'A STATE UPDATE: startTransition(() => setValue(v))',
  },
  {
    aspect: 'You need access to…',
    deferred: 'Only the value. Works on a prop you received from a parent, or a value from a library.',
    transition: 'The setter (or the code that triggers the update). You must own the update.',
  },
  {
    aspect: 'How many states?',
    deferred: 'One. React keeps the old copy for you (value vs deferred value).',
    transition: 'Often two for inputs: an urgent one for the field, a transition one for the slow part.',
  },
  {
    aspect: 'Pending signal',
    deferred: 'Compute it: value !== deferredValue',
    transition: 'Built in: const [isPending, startTransition] = useTransition()',
  },
  {
    aspect: 'Typical use',
    deferred: 'A slow list or chart that RECEIVES a fast-changing value (search text, slider).',
    transition: 'A user action that SWITCHES the screen: tabs, filters, navigation, "Apply".',
  },
  {
    aspect: 'Must the slow part be memo’d?',
    deferred: 'Yes. Wrap it in memo(), or the urgent render re-renders it with the old value anyway.',
    transition: 'Only if the urgent update re-renders it too (e.g. text and query in the same parent). For a tab switch, no.',
  },
  {
    aspect: 'Interruptible?',
    deferred: 'Yes. The background render is restarted when the value changes again.',
    transition: 'Yes. A newer update (urgent or transition) interrupts the pending render.',
  },
  {
    aspect: 'With Suspense',
    deferred: 'Shows the old content while the new value suspends, instead of the fallback.',
    transition: 'Same: an already-visible boundary keeps old content instead of showing the fallback.',
  },
  {
    aspect: 'Async work (React 19)',
    deferred: 'No. It only defers rendering.',
    transition: 'Yes: startTransition(async () => { await save(); setX() }) keeps isPending true while it runs.',
  },
  {
    aspect: 'Fixed delay?',
    deferred: 'No. On a fast device the deferred render follows right away (unlike debounce).',
    transition: 'No. It is a priority, not a timer.',
  },
  {
    aspect: 'In one sentence',
    deferred: '"Show this value late if rendering it is slow."',
    transition: '"This update can wait; keep the UI responsive meanwhile."',
  },
];

export function ComparePage() {
  return (
    <div className="stack" style={{ gap: '1rem' }}>
      <Card title="useDeferredValue vs useTransition">
        <p className="muted">
          Both tell React “this render is not urgent”, so typing and clicking stay responsive. The difference is <strong>where you hook in</strong>: at
          the value you READ, or at the update you WRITE.
        </p>
        <div style={{ overflowX: 'auto' }}>
          <table className="compare">
            <thead>
              <tr>
                <th scope="col"> </th>
                <th scope="col">useDeferredValue</th>
                <th scope="col">useTransition</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.aspect}>
                  <th scope="row">{r.aspect}</th>
                  <td>{r.deferred}</td>
                  <td>{r.transition}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid-2">
        <Card title="Same search, useDeferredValue">
          <pre className="code">{`const [query, setQuery] = useState('');
const deferredQuery = useDeferredValue(query);
const isStale = query !== deferredQuery;

<input value={query}
  onChange={(e) => setQuery(e.target.value)} />
<div className={isStale ? 'stale' : ''}>
  <SlowResults query={deferredQuery} /> {/* memo! */}
</div>`}</pre>
        </Card>
        <Card title="Same search, useTransition">
          <pre className="code">{`const [text, setText] = useState('');
const [query, setQuery] = useState('');
const [isPending, startTransition] = useTransition();

<input value={text} onChange={(e) => {
  setText(e.target.value);                      // urgent
  startTransition(() => setQuery(e.target.value)); // can wait
}} />
<div className={isPending ? 'stale' : ''}>
  <SlowResults query={query} />
</div>`}</pre>
        </Card>
      </div>

      <Card title="Which one?">
        <ul>
          <li>
            You only have the <strong>value</strong> (a prop, a context value, a library hook) → <code>useDeferredValue</code>.
          </li>
          <li>
            You own the <strong>event</strong> that changes the screen (click, submit, navigation, async save) → <code>useTransition</code>.
          </li>
          <li>
            Neither makes slow code faster. If one render is slow everywhere, also fix the render (memo, virtualize, less work). See Lab 7 for{' '}
            <code>useDeferredValue</code> alone.
          </li>
        </ul>
      </Card>
    </div>
  );
}
