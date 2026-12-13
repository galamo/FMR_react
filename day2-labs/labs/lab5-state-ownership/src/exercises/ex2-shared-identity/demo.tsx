import { useEffect, useRef, useState } from 'react';
import { Card } from '@shared/ui/Card';
import { createHostStore, HOST_USERS, type HostSession } from './hostStore';
import { mountWidgets } from './mountWidgets';

export default function Ex2Demo() {
  const [session] = useState(() => createHostStore<HostSession>({ user: HOST_USERS[0]! }));
  const headerSlot = useRef<HTMLDivElement>(null);
  const ordersSlot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const headerEl = headerSlot.current?.appendChild(document.createElement('div'));
    const ordersEl = ordersSlot.current?.appendChild(document.createElement('div'));
    if (!headerEl || !ordersEl) return;
    const unmount = mountWidgets(session, headerEl, ordersEl);
    return () => {
      setTimeout(() => {
        unmount();
        headerEl.remove();
        ordersEl.remove();
      });
    };
  }, [session]);

  return (
    <Card title="Ex 2 · Shared identity across two roots">
      <div className="stack" style={{ gap: '1rem' }}>
        <p className="small">Switch the user in the header. Does the orders widget follow? Then use the host buttons.</p>
        <div className="row small">
          Host page:
          {HOST_USERS.map((u) => (
            <button key={u.id} type="button" className="btn btn-ghost" onClick={() => session.set({ user: u })}>
              Sign in as {u.name}
            </button>
          ))}
        </div>
        <div ref={headerSlot} style={{ border: '2px dashed var(--border)', padding: '0.75rem', borderRadius: 8 }} />
        <div ref={ordersSlot} style={{ border: '2px dashed var(--border)', padding: '0.75rem', borderRadius: 8 }} />
      </div>
    </Card>
  );
}
