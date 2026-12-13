/** Given: what the host page does. Two placeholders, two createRoot() calls, no common React parent. */
import { createRoot } from 'react-dom/client';
import { HeaderWidget } from './HeaderWidget';
import type { HostSession, HostStore } from './hostStore';
import { OrdersWidget } from './OrdersWidget';

export function mountWidgets(session: HostStore<HostSession>, headerEl: HTMLElement, ordersEl: HTMLElement): () => void {
  const headerRoot = createRoot(headerEl);
  const ordersRoot = createRoot(ordersEl);
  headerRoot.render(<HeaderWidget session={session} />);
  ordersRoot.render(<OrdersWidget session={session} />);
  return () => {
    headerRoot.unmount();
    ordersRoot.unmount();
  };
}
