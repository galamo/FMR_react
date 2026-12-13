import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Card } from '@shared/ui/Card';
import { TENANT_NAMES } from '@shared/contracts/day2';
import { createHostStore, HOST_USERS, useHostStore, type HostSession, type HostStore } from './hostStore';
import { useRenderCount } from './useRenderCount';

// ---- Two independently mounted widgets ----------------------------------------------------

function HeaderWidget({ session }: { session: HostStore<HostSession> }) {
  const user = useHostStore(session, (s) => s.user);
  const renders = useRenderCount();
  return (
    <div className="row" style={{ justifyContent: 'space-between' }}>
      <strong>ShopOps header widget</strong>
      <label className="row small">
        Signed in as
        <select
          value={user.id}
          onChange={(e) => {
            const next = HOST_USERS.find((u) => u.id === e.target.value);
            if (next) session.set({ user: next }); // the contract lets widgets ask the host to switch
          }}
        >
          {HOST_USERS.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
      </label>
      <span className="badge">renders: {renders}</span>
    </div>
  );
}

function OrdersWidget({ session }: { session: HostStore<HostSession> }) {
  // Two primitive selectors: this widget re-renders only when the name or tenant changes.
  const name = useHostStore(session, (s) => s.user.name);
  const tenantId = useHostStore(session, (s) => s.user.tenantId);
  const renders = useRenderCount();
  return (
    <div className="stack">
      <strong>ShopOps orders widget</strong>
      <p style={{ margin: 0 }}>
        Showing orders for <strong>{TENANT_NAMES[tenantId]}</strong>, as {name}.
      </p>
      <span className="badge">renders: {renders}</span>
    </div>
  );
}

/** What a host page does: create a root per placeholder. Returns a cleanup function. */
function mountWidgets(session: HostStore<HostSession>, headerSlot: HTMLElement, ordersSlot: HTMLElement): () => void {
  const headerEl = headerSlot.appendChild(document.createElement('div'));
  const ordersEl = ordersSlot.appendChild(document.createElement('div'));
  const headerRoot = createRoot(headerEl);
  const ordersRoot = createRoot(ordersEl);
  headerRoot.render(<HeaderWidget session={session} />);
  ordersRoot.render(<OrdersWidget session={session} />);
  return () => {
    // Unmount after the current React work is done (unmounting a root during a commit warns).
    setTimeout(() => {
      headerRoot.unmount();
      ordersRoot.unmount();
      headerEl.remove();
      ordersEl.remove();
    });
  };
}

// ---- The "host page" ---------------------------------------------------------------------

export function TwoRootsDemo() {
  const [session] = useState(() => createHostStore<HostSession>({ user: HOST_USERS[0]! }));
  const headerSlot = useRef<HTMLDivElement>(null);
  const ordersSlot = useRef<HTMLDivElement>(null);
  const user = useHostStore(session, (s) => s.user);

  useEffect(() => {
    if (!headerSlot.current || !ordersSlot.current) return;
    return mountWidgets(session, headerSlot.current, ordersSlot.current);
  }, [session]);

  return (
    <Card title="Host page with two React roots">
      <div className="stack" style={{ gap: '1rem' }}>
        <div className="callout callout-info small">
          <strong>Host page code</strong> (owns the session):{' '}
          {HOST_USERS.map((u) => (
            <button key={u.id} type="button" className="btn btn-ghost" aria-pressed={u.id === user.id} onClick={() => session.set({ user: u })}>
              Sign in as {u.name}
            </button>
          ))}
        </div>
        <div style={{ border: '2px dashed var(--border)', padding: '0.75rem', borderRadius: 8 }}>
          <p className="small muted" style={{ margin: '0 0 0.5rem' }}>
            #header-slot · createRoot() #1
          </p>
          <div ref={headerSlot} />
        </div>
        <div style={{ border: '2px dashed var(--border)', padding: '0.75rem', borderRadius: 8 }}>
          <p className="small muted" style={{ margin: '0 0 0.5rem' }}>
            #orders-slot · createRoot() #2
          </p>
          <div ref={ordersSlot} />
        </div>
      </div>
    </Card>
  );
}
