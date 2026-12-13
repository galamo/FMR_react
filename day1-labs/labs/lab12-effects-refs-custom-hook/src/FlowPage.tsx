import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const RED = '#ff6b6b';
const GREEN = '#3ddc97';
const BLUE = '#5cc8ff';
const AMBER = '#ffb547';
const VIOLET = '#b18cff';

const layoutFlow: FlowSpec = {
  title: 'Setting a height: useEffect vs useLayoutEffect',
  lanes: [
    {
      label: 'useEffect',
      c: BLUE,
      nodes: [
        { id: 'e1', label: 'Commit', sub: 'DOM ready', c: AMBER },
        { id: 'e2', label: 'Paint', lines: ['height: auto', '(user sees it)'], c: RED },
        { id: 'e3', label: 'Effect', lines: ["height = 250"], c: BLUE },
        { id: 'e4', label: 'Paint again', lines: ['box grows', 'visible change'], c: RED },
      ],
    },
    {
      label: 'useLayoutEffect',
      c: GREEN,
      nodes: [
        { id: 'l1', label: 'Commit', sub: 'DOM ready', c: AMBER },
        { id: 'l2', label: 'Layout effect', lines: ['height = 250', 'blocks paint'], c: GREEN },
        { id: 'l3', label: 'Paint', lines: ['250px from the', 'first frame ✓'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['e1', 'l1'], txt: 'React has written the box to the DOM. Nothing is painted yet.' },
    { on: ['e2'], p: [{ from: 'e1', label: 'paint', c: RED }], txt: 'useEffect: the browser paints first. The user sees the auto-height box.' },
    { on: ['e3', 'e4'], p: [{ from: 'e2', c: BLUE }, { from: 'e3', label: 'repaint', c: RED }], txt: 'Then the effect sets 250px and the box visibly changes. That is a flicker.', d: 4 },
    { on: ['l2'], p: [{ from: 'l1', label: 'before paint', c: GREEN }], txt: 'useLayoutEffect runs before paint (synchronously, so keep it short)…' },
    { on: ['l3'], p: [{ from: 'l2', label: 'paint', c: GREEN }], txt: '…so the first frame already has the final height.' },
  ],
};

const fetchFlow: FlowSpec = {
  title: 'useFetch: switch Users → Posts while Users is slow',
  lanes: [
    {
      label: 'Naive effect',
      c: RED,
      nodes: [
        { id: 'n1', label: 'url = users', lines: ['fetch users', '(2.5 s)'], c: BLUE },
        { id: 'n2', label: 'url = posts', lines: ['fetch posts', 'old list still', 'on screen ✗'], c: AMBER },
        { id: 'n3', label: 'Posts answer', lines: ['setData(posts)'], c: GREEN },
        { id: 'n4', label: 'Users answer', lines: ['setData(users)', 'under “Posts” ✗'], c: RED },
      ],
    },
    {
      label: 'useFetch (AbortController)',
      c: GREEN,
      nodes: [
        { id: 'f1', label: 'url = users', lines: ['controller₁', 'fetch(signal₁)'], c: BLUE },
        { id: 'f2', label: 'url = posts', lines: ['cleanup:', 'abort(signal₁)', 'loading = true'], c: VIOLET },
        { id: 'f3', label: 'Posts answer', lines: ['key matches', 'setStored ✓'], c: GREEN },
        { id: 'f4', label: 'Users?', lines: ['request cancelled', 'never arrives ✓'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['n1', 'f1'], txt: 'The Effect runs for url = /api/users and starts a slow request.' },
    { on: ['n2'], p: [{ from: 'n1', label: 'select', c: AMBER }], txt: 'Naive: the user picks Posts. A second request starts; the users list stays visible under “Posts”.' },
    { on: ['n3', 'n4'], p: [{ from: 'n2', c: GREEN }, { from: 'n3', label: 'late', c: RED }], txt: 'Posts answers, then the late users answer overwrites it.', d: 4 },
    { on: ['f2'], p: [{ from: 'f1', label: 'deps changed', c: VIOLET }], txt: 'useFetch: React runs the cleanup, which aborts request 1. The stored result belongs to the old url, so loading is true.', d: 4.5 },
    { on: ['f3'], p: [{ from: 'f2', c: GREEN }], txt: 'Posts answers; its key matches the current url, so it is stored and shown.' },
    { on: ['f4'], p: [{ from: 'f3', label: 'aborted', c: GREEN }], txt: 'The users request was cancelled (check the Network tab and the API terminal). It can never land.' },
  ],
};

export function FlowPage() {
  return (
    <>
      <LabInfo
        what="Effects synchronize with something outside React (the DOM, timers, the network). Refs hold values that must not render. A custom hook (useFetch) has an explicit contract: data, loading, error, refetch."
        steps={[
          'Without: watch the blue box grow after it appears (Remount boxes to replay).',
          'Without: tick a few times, change Interval ms to 2000 (nothing changes), click Unmount ticks: “bad tick” keeps logging.',
          'Without: reload, then switch to Posts immediately: Posts shows, then the slow Users answer replaces it.',
          'With: the green box is 250px from the first frame; the good interval retimes and stops on unmount; useFetch never shows the old list.',
          'Stop the API (npm run api) and reload: the fetch section shows “Error: …” and no list.',
        ]}
        files={[
          ['src/LayoutCompare.tsx', 'useEffect vs useLayoutEffect'],
          ['src/Ticks.tsx', 'TickBad (no cleanup, stale interval) vs TickGood'],
          ['src/useFetch.ts', 'useFetch contract + the naive version'],
          ['src/FetchPanel.tsx', 'reads only the hook result'],
          ['api/routes.ts', 'GET /api/users, /api/posts (800 ms)'],
        ]}
        notes={[
          'Overlap: Lab 4 (Effects) covers cleanup, AbortController, stale closures and useLayoutEffect on the product search; Lab 5 covers the stale-response race in depth.',
          'Plan change: the data comes from the lab API (/api/users, /api/posts on port 4000 through the Vite proxy) instead of a separate node:http server on 4040.',
        ]}
      />
      <FlowDiagram spec={layoutFlow} />
      <FlowDiagram spec={fetchFlow} />
    </>
  );
}
