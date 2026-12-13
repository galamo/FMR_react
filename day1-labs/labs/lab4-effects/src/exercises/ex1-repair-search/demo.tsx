import { useEffect, useState, useSyncExternalStore } from 'react';
import { configureApi } from '@shared/api';
import { installWindowListenerCounter, type ListenerCounter } from '@shared/devtools/listenerCounter';
import { Button } from '@shared/ui/Button';
import { OrderLookup } from './OrderLookup';

const counter: ListenerCounter = installWindowListenerCounter(['resize', 'keydown']);

export default function Ex1Demo() {
  const [open, setOpen] = useState(true);
  const count = useSyncExternalStore(counter.subscribe, () => counter.count());

  useEffect(() => {
    // Make the race easy to see: short queries are slow.
    configureApi({ latency: ({ params }) => (String(params.query ?? '').length <= 1 ? 1500 : 200) });
    return () => configureApi({ latency: undefined }); // back to the server default
  }, []);

  return (
    <div className="grid-2" style={{ gridTemplateColumns: 'minmax(0, 2fr) minmax(240px, 1fr)', alignItems: 'start' }}>
      <div className="stack">
        <div className="callout callout-info">
          A: type <code>ada</code> quickly (1-letter queries take 1.5 s). B: toggle the widget a few times and watch the
          counter. C: watch the timer.
        </div>
        {open && <OrderLookup />}
      </div>
      <section className="card stack" aria-label="Listener counter">
        <h2>Window listeners</h2>
        <p style={{ fontSize: '2rem', margin: 0 }}>{count}</p>
        <p className="small muted">resize + keydown listeners attached right now. A healthy widget: 2 while open, 0 when closed.</p>
        <Button onClick={() => setOpen((o) => !o)}>{open ? 'Close' : 'Open'} the lookup</Button>
      </section>
    </div>
  );
}
