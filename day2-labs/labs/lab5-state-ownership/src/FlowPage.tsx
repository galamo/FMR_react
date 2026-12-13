import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const RED = '#ff6b6b';
const GREEN = '#3ddc97';
const BLUE = '#5cc8ff';
const AMBER = '#ffb547';
const VIOLET = '#b18cff';

/** Flow 1: changing the status filter while ORD-2043 is selected. */
export const ownershipFlow: FlowSpec = {
  title: 'Select ORD-2043, then filter to “paid”',
  lanes: [
    {
      label: 'Copies + a sync Effect',
      c: RED,
      nodes: [
        { id: 'a1', label: 'Child select', lines: ['setValue(paid)', 'child copy'], c: BLUE },
        { id: 'a2', label: 'Render 1', lines: ['parent: all', 'child: paid', 'out of sync'], c: RED },
        { id: 'a3', label: 'Effect', lines: ['onChange(paid)', 'parent copy'], c: AMBER },
        { id: 'a4', label: 'Render 2', lines: ['rows = paid', 'selected: 2043 ✗', 'Cancel 1'], c: RED },
      ],
    },
    {
      label: 'One owner each',
      c: GREEN,
      nodes: [
        { id: 'b1', label: 'onChange', lines: ['setStatus(paid)', '→ URL ?status'], c: BLUE },
        { id: 'b2', label: 'Same event', lines: ["dispatch('prune')", 'drop 2043'], c: VIOLET },
        { id: 'b3', label: 'One render', lines: ['rows = derived', 'selected = 0 ✓'], c: GREEN },
        { id: 'b4', label: 'Back button', lines: ['popstate', 'URL → all ✓'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['a1', 'b1'], txt: 'The user picks “paid” in the Status select. ORD-2043 (pending) is selected.' },
    { on: ['a2'], p: [{ from: 'a1', c: RED }], txt: 'Copies: the child updates ITS copy. The parent still says “all”. One render shows two different filters.' },
    { on: ['a3'], p: [{ from: 'a2', label: 'after paint', c: AMBER }], txt: 'An Effect copies the child value into the parent. That is a second render, one frame late.', d: 4.2 },
    {
      on: ['a4'],
      p: [{ from: 'a3', label: 'render 2', c: RED }],
      txt: 'Now the rows are right, but the selection was never told: ORD-2043 is hidden AND still selected. “Cancel 1 selected” would cancel it.',
      d: 5,
    },
    { on: ['b2'], p: [{ from: 'b1', label: 'same handler', c: VIOLET }], txt: 'One owner: the URL owns the filter. The SAME event handler also prunes the selection reducer.', d: 4.5 },
    { on: ['b3'], p: [{ from: 'b2', label: 'one render', c: GREEN }], txt: 'One render: visible rows and counts are derived. Nothing hidden stays selected.' },
    { on: ['b4'], p: [{ from: 'b3', label: 'history', c: GREEN }], txt: 'Because the filter lives in the URL, the browser’s Back button restores it (popstate → useSyncExternalStore).', d: 4.5 },
  ],
};

/** Flow 2: two React roots that need the same signed-in user. */
export const hostFlow: FlowSpec = {
  title: 'Two createRoot() calls, one signed-in user',
  lanes: [
    {
      label: 'Each root keeps a copy',
      c: RED,
      nodes: [
        { id: 'h1', label: 'Header root', lines: ['useState(user)', 'switch → Grace'], c: BLUE },
        { id: 'h2', label: 'Header', lines: ['shows Grace'], c: GREEN },
        { id: 'h3', label: 'Orders root', lines: ['useState(user)', 'still Ada ✗'], c: RED },
      ],
    },
    {
      label: 'Host store + useSyncExternalStore',
      c: GREEN,
      nodes: [
        { id: 's1', label: 'Header root', lines: ['session.set(Grace)'], c: BLUE },
        { id: 's2', label: 'Host store', lines: ['state = Grace', 'notify listeners'], c: VIOLET },
        { id: 's3', label: 'Both roots', lines: ['getSnapshot()', 're-render ✓'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['h1', 's1'], txt: 'The header widget switches the user. The two widgets were mounted by the host with two separate createRoot() calls.' },
    { on: ['h2'], p: [{ from: 'h1', c: GREEN }], txt: 'With private copies the header updates itself…' },
    { on: ['h3'], txt: '…but the orders widget has its own copy. No common parent means no Context and no lifted state can reach it.', d: 4.5 },
    { on: ['s2'], p: [{ from: 's1', label: 'set()', c: VIOLET }], txt: 'With a host store, the widget asks the OWNER to change: session.set(Grace). The store notifies every subscriber.' },
    { on: ['s3'], p: [{ from: 's2', label: 'subscribe', c: GREEN }], txt: 'Each root subscribed with useSyncExternalStore, so both re-render with the same snapshot. One owner, many readers.', d: 4.5 },
  ],
};

export function FlowPage() {
  return (
    <div className="stack" style={{ gap: '1rem' }}>
      <LabInfo
        what={
          <>
            Every value gets <strong>one owner</strong>: local UI state, derived values, server data, navigation state (the URL) or host-owned
            state. Copies plus sync Effects are where bugs come from.
          </>
        }
        steps={[
          <>Orders desk: select <strong>ORD-2043</strong>, filter to <strong>paid</strong>, see “Cancel 0 selected”. Press the browser’s Back button.</>,
          <>Context renders: press “Unrelated parent update” with the checkbox off, then on. Compare the render counters.</>,
          <>Two roots: switch the user in the header widget, then with the host buttons. Both roots follow.</>,
        ]}
        files={[
          ['src/example/useUrlState.ts', 'the URL as an external store'],
          ['src/example/selectionReducer.ts', 'related transitions in one reducer'],
          ['src/example/OrdersDesk.tsx', 'the owner of each value, listed at the top'],
          ['src/example/ContextRendersDemo.tsx', 'provider value identity and re-renders'],
          ['src/example/hostStore.ts', 'host store + useSyncExternalStore, iframe message type'],
        ]}
        notes={['Iframes share no memory: the same host contract goes over postMessage (see docs/host-boundaries.md).']}
      />
      <FlowDiagram spec={ownershipFlow} />
      <FlowDiagram spec={hostFlow} />
    </div>
  );
}
