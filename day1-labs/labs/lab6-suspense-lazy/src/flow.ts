import type { FlowSpec } from '@shared/ui/FlowDiagram';

const RED = '#ff6b6b';
const GREEN = '#3ddc97';
const BLUE = '#5cc8ff';
const AMBER = '#ffb547';
const VIOLET = '#b18cff';

export const lazyFlow: FlowSpec = {
  title: 'Eager vs lazy sub-routes',
  lanes: [
    {
      label: 'Static import (eager)',
      c: RED,
      nodes: [
        { id: 'e1', label: 'Download', sub: 'main bundle', lines: ['app shell', '+ Reports', '+ Analytics', '+ Settings'], c: RED },
        { id: 'e2', label: 'Evaluate', lines: ['run ALL modules', 'even unused ones'], c: RED },
        { id: 'e3', label: 'First paint', lines: ['late: waited', 'for everything'], c: AMBER },
        { id: 'e4', label: 'Open /reports', lines: ['already loaded', 'instant'], c: GREEN },
      ],
    },
    {
      label: 'React.lazy + Suspense',
      c: GREEN,
      nodes: [
        { id: 'l1', label: 'Download', sub: 'main bundle', lines: ['app shell only'], c: GREEN },
        { id: 'l2', label: 'First paint', lines: ['early', 'small bundle'], c: GREEN },
        { id: 'l3', label: 'Open /reports', lines: ['render <Lazy/>', 'import() starts', 'it suspends'], c: BLUE },
        { id: 'l4', label: 'Fallback', lines: ['<Suspense>', 'skeleton;', 'nav still works'], c: AMBER },
        { id: 'l5', label: 'Chunk ready', lines: ['render Reports', 'cached next time'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['e1', 'l1'], txt: 'The browser downloads the main bundle. Eager: it contains every sub-page. Lazy: only the shell.' },
    { on: ['e2'], p: [{ from: 'e1', label: 'parse + run', c: RED }], txt: 'Eager: every imported module is evaluated before the app can render, used or not.' },
    { on: ['e3', 'l2'], p: [{ from: 'e2', c: AMBER }, { from: 'l1', label: 'sooner', c: GREEN }], txt: 'So the eager app paints later. The lazy app paints as soon as the shell is ready.' },
    { on: ['e4'], p: [{ from: 'e3', label: 'click', c: GREEN }], txt: 'Eager upside: opening a sub-route is instant, the code is already there.' },
    { on: ['l3'], p: [{ from: 'l2', label: 'click', c: BLUE }], txt: 'Lazy: the first render of <ReportsPage/> calls import(). The component suspends.' },
    { on: ['l4'], p: [{ from: 'l3', label: 'suspend', c: AMBER }], txt: 'The nearest <Suspense> shows its fallback. Only the outlet waits; the sub-nav stays interactive.' },
    { on: ['l5'], p: [{ from: 'l4', label: 'chunk loaded', c: GREEN }], txt: 'The chunk arrives, React retries the render and swaps the fallback for the page. Next visit: cached.' },
    { on: ['e1', 'e2', 'e3', 'e4', 'l1', 'l2', 'l3', 'l4', 'l5'], txt: 'Split at real boundaries (routes, heavy panels). Prefetch on hover to hide the wait.', d: 5 },
  ],
};

export const useFlow: FlowSpec = {
  title: 'useEffect fetching vs use(promise) + Suspense',
  lanes: [
    {
      label: 'useEffect + useState',
      c: RED,
      nodes: [
        { id: 'f1', label: 'Render', lines: ['data = null', '→ skeleton'], c: BLUE },
        { id: 'f2', label: 'useEffect', lines: ['fetch(summary)'], c: AMBER },
        { id: 'f3', label: 'setState', lines: ['render summary', 'mount child'], c: BLUE },
        { id: 'f4', label: 'Child effect', lines: ['fetch(top)', 'starts LATE'], c: RED },
        { id: 'f5', label: 'Done', sub: '≈ 2.4 s', lines: ['2 × loading', '2 × guards'], c: RED },
      ],
    },
    {
      label: 'use(promise) + <Suspense>',
      c: GREEN,
      nodes: [
        { id: 's1', label: 'Parent', lines: ['p1 = summary()', 'p2 = top()', 'both start now'], c: VIOLET },
        { id: 's2', label: 'Child render', lines: ['use(p1)', 'pending → suspend'], c: AMBER },
        { id: 's3', label: '<Suspense>', lines: ['show fallback'], c: AMBER },
        { id: 's4', label: 'Resolved', lines: ['React retries', 'use(p1) → data'], c: GREEN },
        { id: 's5', label: 'Done', sub: '≈ 1.2 s', lines: ['no effects', 'no loading state'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['f1', 's1'], txt: 'useEffect: the first render has no data. use(): the parent starts both requests before rendering the cards.' },
    { on: ['f2'], p: [{ from: 'f1', label: 'after paint', c: AMBER }], txt: 'The Effect runs after paint and only then starts request 1.' },
    { on: ['f3'], p: [{ from: 'f2', label: '1.2 s', c: BLUE }], txt: 'setState → re-render. Now the child that needs request 2 finally mounts…' },
    { on: ['f4', 'f5'], p: [{ from: 'f3', c: RED }, { from: 'f4', label: '+1.2 s', c: RED }], txt: '…and its Effect starts request 2. A waterfall: ≈ 2.4 s, plus loading state and a stale guard in each component.', d: 4.5 },
    { on: ['s2'], p: [{ from: 's1', label: 'promises', c: VIOLET }], txt: 'use(): the card calls use(p1). The promise is pending, so the card suspends.' },
    { on: ['s3'], p: [{ from: 's2', label: 'suspend', c: AMBER }], txt: 'The nearest <Suspense> boundary shows its fallback for the whole group.' },
    { on: ['s4', 's5'], p: [{ from: 's3', label: '1.2 s', c: GREEN }, { from: 's4', c: GREEN }], txt: 'Both promises resolve at ≈ 1.2 s (in parallel). React retries the render; use() returns the data.', d: 4.5 },
    { on: ['f1', 'f2', 'f3', 'f4', 'f5', 's1', 's2', 's3', 's4', 's5'], txt: 'Rule: the promise must be stable (cached), not created inside the component that calls use().', d: 5 },
  ],
};
