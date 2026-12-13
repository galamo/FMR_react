import { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Card } from '@shared/ui/Card';
import { ReturnsWidget } from './consumer/ReturnsWidget';
import { OrdersWidget } from './OrdersWidget';

/**
 * The host page: our OrdersWidget renders in the main root; the other team's ReturnsWidget is
 * mounted in ITS OWN root on a placeholder, as a micro-frontend host would do.
 * Both share one copy of React because panel-kit lists react as a PEER dependency.
 */
export function HostPage() {
  const slotRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = slotRef.current!.appendChild(document.createElement('div'));
    const root = createRoot(el);
    root.render(<ReturnsWidget />);
    return () => {
      setTimeout(() => {
        root.unmount();
        el.remove();
      });
    };
  }, []);

  return (
    <div className="grid-2" style={{ alignItems: 'start' }}>
      <Card title="Our team · main root">
        <OrdersWidget />
      </Card>
      <Card title="Returns team · its own root">
        <div ref={slotRef} />
        <p className="small muted">Press “/” anywhere on the page: the returns search gets focus through its handle.</p>
      </Card>
    </div>
  );
}
