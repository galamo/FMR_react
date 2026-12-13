import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const RED = '#ff6b6b';
const GREEN = '#3ddc97';
const BLUE = '#5cc8ff';
const AMBER = '#ffb547';
const VIOLET = '#b18cff';

const measureFlow: FlowSpec = {
  title: 'How a metric gets from the page to your list',
  lanes: [
    {
      label: 'reportWebVitals()',
      c: BLUE,
      nodes: [
        { id: 'm1', label: 'Browser', lines: ['PerformanceObserver', 'LCP, layout-shift,', 'event timing'], c: VIOLET },
        { id: 'm2', label: 'web-vitals', lines: ['onLCP onINP onCLS', 'onFCP onTTFB', 'value + rating'], c: BLUE },
        { id: 'm3', label: 'onReport', lines: ['console.log', 'CustomEvent', 'sendBeacon'], c: AMBER },
        { id: 'm4', label: 'Home', lines: ['useEffect listens', '“web-vital”', 'appends a line'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['m1'], txt: 'The browser records paint, layout-shift and input timing entries while the page runs.' },
    { on: ['m2'], p: [{ from: 'm1', c: BLUE }], txt: 'web-vitals turns them into LCP, INP, CLS (plus FCP, TTFB) with a rating: good / needs-improvement / poor.' },
    { on: ['m3'], p: [{ from: 'm2', label: 'metric', c: AMBER }], txt: 'Our callback logs it, dispatches a window event and beacons it (to a real collector in production).' },
    { on: ['m4'], p: [{ from: 'm3', label: 'event', c: GREEN }], txt: 'Home subscribes in an Effect (and unsubscribes in cleanup) and shows the list.' },
  ],
};

const usersFlow: FlowSpec = {
  title: 'Opening Users and typing in Search',
  lanes: [
    {
      label: 'Without: no reserved space, heavy rows',
      c: RED,
      nodes: [
        { id: 'a1', label: 'Mount', lines: ['“Loading users…”', 'tiny box'], c: BLUE },
        { id: 'a2', label: '2.2 s later', lines: ['banner inserted', 'ABOVE content'], c: RED },
        { id: 'a3', label: 'CLS', lines: ['search + list', 'jump down ✗'], c: RED },
        { id: 'a4', label: 'Type', lines: ['30 rows × 4 ms', 'INP ≈ 150 ms+ ✗'], c: RED },
      ],
    },
    {
      label: 'With: reserved slots, cheap rows',
      c: GREEN,
      nodes: [
        { id: 'b1', label: 'Mount', lines: ['skeletons', 'min-height set'], c: BLUE },
        { id: 'b2', label: '2.2 s later', lines: ['rows fill the', 'reserved space'], c: GREEN },
        { id: 'b3', label: 'CLS', lines: ['nothing moves', '≈ 0 ✓'], c: GREEN },
        { id: 'b4', label: 'Type', lines: ['plain filter', 'INP low ✓'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['a1', 'b1'], txt: 'Users mounts and requests /api/vitals/users (2.2 s). Without: a small loading line. With: skeletons that hold the final height.' },
    { on: ['a2', 'a3'], p: [{ from: 'a1', label: 'data', c: RED }, { from: 'a2', label: 'shift', c: RED }], txt: 'Without: a banner appears above the search box. Everything below moves: layout shift.', d: 4.5 },
    { on: ['b2', 'b3'], p: [{ from: 'b1', label: 'data', c: GREEN }, { from: 'b2', c: GREEN }], txt: 'With: the rows replace skeletons in place. Nothing above them moves.', d: 4 },
    { on: ['a4'], p: [{ from: 'a3', label: 'keystroke', c: RED }], txt: 'Without: each keystroke re-renders 30 slow rows before the next paint. That delay is INP.' },
    { on: ['b4'], p: [{ from: 'b3', label: 'keystroke', c: GREEN }], txt: 'With: the same filter is cheap; the next frame paints quickly.' },
    { on: ['a1', 'a2', 'a3', 'a4', 'b1', 'b2', 'b3', 'b4'], txt: 'LCP is per page load: use “Reload this page” on /users to measure it again.', d: 5 },
  ],
};

export function FlowPage() {
  return (
    <>
      <LabInfo
        what="Measure LCP, INP and CLS from the page with the web-vitals library, and see what moves them: late content that shifts the layout, and slow renders on input."
        steps={[
          'Without: go to Users, wait for the banner (watch the content jump), type in Search. Back to Home: CLS and INP are reported, often “poor”.',
          'With: do the same. CLS stays near 0, INP stays low.',
          'Click “Reload this page” while on /users to measure LCP for that page.',
          'Record a Performance trace in DevTools to see the long tasks and the layout shift yourself.',
        ]}
        files={[
          ['src/reportWebVitals.ts', 'onCLS, onINP, onLCP, onFCP, onTTFB (no onFID)'],
          ['src/pages/Home.tsx', 'listens to the “web-vital” event'],
          ['src/pages/Users.tsx', 'UsersSlow vs UsersFast'],
          ['src/VitalsApp.tsx', 'React Router: Home, Products, Users'],
          ['api/routes.ts', 'GET /api/vitals/users (2200 ms)'],
        ]}
        notes={[
          'Plan changes: the router is a HashRouter with a basename (the lab shell owns the URL hash) instead of BrowserRouter. The plan said not to force a layout shift; the Without page does it on purpose to have a “before”.',
          'Metrics are per document: switching between Without and With keeps the same CLS session. Reload to start clean.',
        ]}
      />
      <FlowDiagram spec={measureFlow} />
      <FlowDiagram spec={usersFlow} />
    </>
  );
}
