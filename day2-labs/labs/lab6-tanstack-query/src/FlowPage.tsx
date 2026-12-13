import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const RED = '#ff6b6b';
const GREEN = '#3ddc97';
const BLUE = '#5cc8ff';
const AMBER = '#ffb547';
const VIOLET = '#b18cff';

/** Flow 1: restock a product while a second widget shows the low-stock count. */
export const mutationFlow: FlowSpec = {
  title: 'Click “+10 Wireless Mouse”',
  lanes: [
    {
      label: 'Copy in useState',
      c: RED,
      nodes: [
        { id: 'a1', label: 'Inventory', lines: ['setRows(copy)', 'stock 3 → 13'], c: BLUE },
        { id: 'a2', label: 'POST restock', lines: ['600 ms', 'cache untouched'], c: AMBER },
        { id: 'a3', label: 'Low-stock widget', lines: ['own copy', 'still says 3 ✗'], c: RED },
        { id: 'a4', label: 'Refetch', lines: ['setRows(server)', 'edit lost?'], c: RED },
      ],
    },
    {
      label: 'Query cache owns it',
      c: GREEN,
      nodes: [
        { id: 'b1', label: 'onMutate', lines: ['cancelQueries', 'snapshot', 'setQueriesData'], c: VIOLET },
        { id: 'b2', label: 'Both widgets', lines: ['same key', 're-render now ✓'], c: GREEN },
        { id: 'b3', label: 'Server', lines: ['ok → nothing', 'error → rollback'], c: AMBER },
        { id: 'b4', label: 'onSettled', lines: ['invalidate', 'refetch once ✓'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['a1', 'b1'], txt: 'The user restocks the Wireless Mouse (stock 3, below the low-stock threshold of 10).' },
    { on: ['a2'], p: [{ from: 'a1', label: 'request', c: AMBER }], txt: 'With a copy in useState, the Inventory edits its own copy and sends the request. Nobody tells the cache.' },
    { on: ['a3'], txt: 'The Low-stock widget reads its own data: it still counts the mouse as low. Two widgets, two truths.', d: 4.2 },
    { on: ['a4'], txt: 'And when a refetch arrives, the sync Effect overwrites the copy: a local edit can silently disappear.', d: 4.5 },
    {
      on: ['b2'],
      p: [{ from: 'b1', label: 'cache write', c: GREEN }],
      txt: 'With the cache as the owner: onMutate cancels running refetches, snapshots every product list and writes stock 13 into the cache. Both widgets read that key, so both update at once.',
      d: 5,
    },
    { on: ['b3'], p: [{ from: 'b2', label: 'POST', c: AMBER }], txt: 'The request runs. If it fails, onError writes the snapshot back: both widgets roll back together.', d: 4.5 },
    { on: ['b4'], p: [{ from: 'b3', label: 'settled', c: GREEN }], txt: 'onSettled invalidates the product lists: one refetch replaces our guess with the server’s real numbers.', d: 4.5 },
  ],
};

/** Flow 2: switching tenant. */
export const tenantFlow: FlowSpec = {
  title: 'Switch tenant: Acme → Globex',
  lanes: [
    {
      label: "Key ['orders']",
      c: RED,
      nodes: [
        { id: 't1', label: 'Select Globex', lines: ["key ['orders']", 'unchanged'], c: BLUE },
        { id: 't2', label: 'Cache hit', lines: ['Acme data', 'under Globex ✗'], c: RED },
        { id: 't3', label: 'Sign out', lines: ['Acme data', 'still cached ✗'], c: RED },
      ],
    },
    {
      label: "Key ['tenant', id, 'orders']",
      c: GREEN,
      nodes: [
        { id: 'u1', label: 'Select Globex', lines: ['new key', 'old key: no readers'], c: BLUE },
        { id: 'u2', label: 'Abort + fetch', lines: ['signal → abort Acme', 'fetch Globex'], c: AMBER },
        { id: 'u3', label: 'Sign out', lines: ["removeQueries(", " ['tenant','acme'])"], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['t1', 'u1'], txt: 'The user switches tenant while Acme’s orders are still loading.' },
    { on: ['t2'], p: [{ from: 't1', c: RED }], txt: 'Same key for every tenant: the cache answers with Acme’s orders under the Globex heading.', d: 4.2 },
    { on: ['u2'], p: [{ from: 'u1', c: AMBER }], txt: 'Tenant in the key: a new cache entry. The Acme query has no readers left, and its queryFn used the signal, so the request is aborted.', d: 5 },
    { on: ['t3'], p: [{ from: 't2', c: RED }], txt: 'Sign out with a flat key: there is no way to find “everything for Acme”, so it stays in memory.' },
    { on: ['u3'], p: [{ from: 'u2', c: GREEN }], txt: 'Tenant-first keys make it one call: removeQueries({ queryKey: [\'tenant\', \'acme\'] }) clears every list of that tenant.', d: 4.5 },
  ],
};

export function FlowPage() {
  return (
    <div className="stack" style={{ gap: '1rem' }}>
      <LabInfo
        what={
          <>
            Server data has <strong>one owner: the query cache</strong>. Widgets read it by key, write through mutations, and never copy it into
            <code> useState</code>. Two React roots can share one cache by receiving the same <code>QueryClient</code>.
          </>
        }
        steps={[
          <>Restock a low-stock product: both widgets (two roots) change at once.</>,
          <>Tick “Make the next restock fail”, restock again: both roll back, an error shows.</>,
          <>Switch category: the old list stays (dimmed) until the new one arrives.</>,
          <>Choose “one per root (two caches)” and restock: the Low-stock widget no longer follows.</>,
          <>Switch tenant to Globex and pick “audio”: the empty state.</>,
        ]}
        files={[
          ['src/example/queries/products.ts', 'key factory + queryOptions'],
          ['src/example/useRestock.ts', 'optimistic update, rollback, invalidate'],
          ['src/example/queryClient.ts', 'staleTime, gcTime, retry, refetchOnWindowFocus'],
          ['src/example/SharedClientDemo.tsx', 'two roots, one (or two) QueryClient'],
        ]}
        notes={['Iframes cannot share a QueryClient: coordinate with postMessage or BroadcastChannel and call invalidateQueries (docs/query-cache-flow.md).']}
      />
      <FlowDiagram spec={mutationFlow} />
      <FlowDiagram spec={tenantFlow} />
    </div>
  );
}
