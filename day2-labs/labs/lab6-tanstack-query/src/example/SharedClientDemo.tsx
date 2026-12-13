import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useEffect, useRef, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { api } from '@shared/api';
import { TENANT_NAMES, TENANTS, type TenantId } from '@shared/contracts/day2';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { InventoryWidget } from './InventoryWidget';
import { LowStockWidget } from './LowStockWidget';
import { createQueryClient } from './queryClient';

type ClientMode = 'shared' | 'separate';

interface MountedWidgets {
  render(tenantId: TenantId): void;
  unmount(): void;
}

/**
 * What the host page does: two placeholders, two createRoot() calls. Each root gets its own
 * <QueryClientProvider>, but in "shared" mode both providers receive the SAME client instance,
 * so they share one cache.
 */
function mountWidgets(inventorySlot: HTMLElement, lowStockSlot: HTMLElement, clients: [QueryClient, QueryClient]): MountedWidgets {
  const inventoryEl = inventorySlot.appendChild(document.createElement('div'));
  const lowStockEl = lowStockSlot.appendChild(document.createElement('div'));
  const roots: [Root, Root] = [createRoot(inventoryEl), createRoot(lowStockEl)];
  return {
    // The host "passes props" to a root by calling render() again.
    render(tenantId) {
      roots[0].render(
        <QueryClientProvider client={clients[0]}>
          <InventoryWidget tenantId={tenantId} />
          <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
        </QueryClientProvider>,
      );
      roots[1].render(
        <QueryClientProvider client={clients[1]}>
          <LowStockWidget tenantId={tenantId} />
        </QueryClientProvider>,
      );
    },
    unmount() {
      setTimeout(() => {
        roots.forEach((r) => r.unmount());
        inventoryEl.remove();
        lowStockEl.remove();
      });
    },
  };
}

export function SharedClientDemo() {
  const [tenantId, setTenantId] = useState<TenantId>('acme');
  const [mode, setMode] = useState<ClientMode>('shared');
  const [generation, setGeneration] = useState(0); // bumped by "Reset": fresh clients, empty caches
  const inventorySlot = useRef<HTMLDivElement>(null);
  const lowStockSlot = useRef<HTMLDivElement>(null);
  const widgets = useRef<MountedWidgets | null>(null);
  const tenantRef = useRef(tenantId);

  // Mount once per client mode (new clients = new caches).
  useEffect(() => {
    if (!inventorySlot.current || !lowStockSlot.current) return;
    const shared = createQueryClient();
    const clients: [QueryClient, QueryClient] = mode === 'shared' ? [shared, shared] : [createQueryClient(), createQueryClient()];
    const mounted = mountWidgets(inventorySlot.current, lowStockSlot.current, clients);
    mounted.render(tenantRef.current);
    widgets.current = mounted;
    return () => {
      mounted.unmount();
      widgets.current = null;
    };
  }, [mode, generation]);

  // Push the new tenant into both roots.
  useEffect(() => {
    tenantRef.current = tenantId;
    widgets.current?.render(tenantId);
  }, [tenantId]);

  return (
    <Card
      title="Host page: two roots, one QueryClient"
      actions={<Button onClick={() => api.resetData().then(() => setGeneration((g) => g + 1))}>Reset server data</Button>}
    >
      <div className="stack" style={{ gap: '1rem' }}>
        <div className="callout callout-info small row" style={{ gap: '1rem' }}>
          <strong>Host page code</strong>
          <label className="row">
            Tenant
            <select value={tenantId} onChange={(e) => setTenantId(e.target.value as TenantId)}>
              {TENANTS.map((t) => (
                <option key={t} value={t}>
                  {TENANT_NAMES[t]}
                </option>
              ))}
            </select>
          </label>
          <label className="row">
            QueryClient
            <select value={mode} onChange={(e) => setMode(e.target.value as ClientMode)}>
              <option value="shared">one shared instance (one cache)</option>
              <option value="separate">one per root (two caches)</option>
            </select>
          </label>
        </div>
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div style={{ border: '2px dashed var(--border)', padding: '0.75rem', borderRadius: 8 }}>
            <p className="small muted" style={{ margin: '0 0 0.5rem' }}>
              #inventory-slot · createRoot() #1 (+ Devtools, bottom-left)
            </p>
            <div ref={inventorySlot} />
          </div>
          <div style={{ border: '2px dashed var(--border)', padding: '0.75rem', borderRadius: 8 }}>
            <p className="small muted" style={{ margin: '0 0 0.5rem' }}>
              #low-stock-slot · createRoot() #2
            </p>
            <div ref={lowStockSlot} />
          </div>
        </div>
      </div>
    </Card>
  );
}
