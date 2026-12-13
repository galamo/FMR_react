import type { FlowSpec } from '@shared/ui/FlowDiagram';

const RED = '#ff6b6b';
const GREEN = '#3ddc97';
const BLUE = '#5cc8ff';
const AMBER = '#ffb547';

export const raceFlow: FlowSpec = {
  title: 'Two Applies, two requests: who wins?',
  lanes: [
    {
      label: 'Without a guard',
      c: RED,
      nodes: [
        { id: 'a1', label: 'Apply A', sub: 'audio', lines: ['fetch(A)', 'takes 4.8 s'], c: BLUE },
        { id: 'a2', label: 'Apply B', sub: 'cables ≤ $100', lines: ['fetch(B)', 'takes 2.1 s'], c: BLUE },
        { id: 'a3', label: 'B answers', sub: 't = 2.6 s', lines: ['setReport(B)', 'chart = B ✓'], c: GREEN },
        { id: 'a4', label: 'A answers', sub: 't = 4.8 s', lines: ['setReport(A)', 'chart = A ✗', 'filters = B'], c: RED },
      ],
    },
    {
      label: 'With isMounted',
      c: GREEN,
      nodes: [
        { id: 'b1', label: 'Apply A', sub: 'effect run #1', lines: ['isMounted₁ = true', 'fetch(A)'], c: BLUE },
        { id: 'b2', label: 'Apply B', sub: 'cleanup #1, run #2', lines: ['isMounted₁ = false', 'isMounted₂ = true', 'fetch(B)'], c: AMBER },
        { id: 'b3', label: 'B answers', sub: 't = 2.6 s', lines: ['isMounted₂? true', 'setReport(B) ✓'], c: GREEN },
        { id: 'b4', label: 'A answers', sub: 't = 4.8 s', lines: ['isMounted₁? false', 'return (ignored)'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['a1', 'b1'], txt: 'The user applies filter A. The Effect runs and starts a request that will take 4.8 s.' },
    { on: ['a2'], p: [{ from: 'a1', label: 'Apply again', c: BLUE }], txt: 'Half a second later they apply filter B. Without a guard, both requests are still "allowed" to set state.' },
    { on: ['a3'], p: [{ from: 'a2', label: '2.1 s', c: GREEN }], txt: 'B is fast and answers first. setReport(B): the chart matches the filters… for now.' },
    { on: ['a4'], p: [{ from: 'a3', label: 'late!', c: RED }], txt: 'Then A’s slow response lands and calls setReport(A). The filters say B, the chart shows A.', d: 4.5 },
    { on: ['b2'], p: [{ from: 'b1', label: 'deps changed', c: AMBER }], txt: 'With the flag: when filters change, React first runs the cleanup of run #1, which sets ITS isMounted to false.', d: 4.5 },
    { on: ['b3'], p: [{ from: 'b2', label: '2.1 s', c: GREEN }], txt: 'B answers. Run #2 is still current (isMounted₂ is true), so setReport(B) runs.' },
    { on: ['b4'], p: [{ from: 'b3', label: 'late', c: GREEN }], txt: 'A answers late. Its closure sees isMounted₁ === false, so it returns without touching state.', d: 4.5 },
    { on: ['a1', 'a2', 'a3', 'a4', 'b1', 'b2', 'b3', 'b4'], txt: 'Each Effect run owns its flag, and cleanup flips it. Only the latest run can set state.', d: 5 },
  ],
};

export const unmountFlow: FlowSpec = {
  title: 'Same flag, second job: leaving the page',
  lanes: [
    {
      label: 'Without a guard',
      c: RED,
      nodes: [
        { id: 'u1', label: 'Mount', lines: ['fetch(report)'], c: BLUE },
        { id: 'u2', label: 'Navigate away', lines: ['component', 'unmounts'], c: AMBER },
        { id: 'u3', label: 'Response', lines: ['setReport()', 'on a dead', 'component'], c: RED },
      ],
    },
    {
      label: 'With isMounted',
      c: GREEN,
      nodes: [
        { id: 'v1', label: 'Mount', lines: ['isMounted = true', 'fetch(report)'], c: BLUE },
        { id: 'v2', label: 'Navigate away', lines: ['cleanup:', 'isMounted = false'], c: AMBER },
        { id: 'v3', label: 'Response', lines: ['isMounted? false', 'ignored ✓'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['u1', 'v1'], txt: 'The dashboard mounts and asks for a report.' },
    { on: ['u2', 'v2'], p: [{ from: 'u1', c: AMBER }, { from: 'v1', c: AMBER }], txt: 'The user leaves before the response arrives. React runs the Effect cleanup.' },
    { on: ['u3'], p: [{ from: 'u2', label: 'late', c: RED }], txt: 'Without a guard, the callback still runs: wasted work, and any side effects (analytics, toasts) still fire.' },
    { on: ['v3'], p: [{ from: 'v2', label: 'late', c: GREEN }], txt: 'With the flag, the callback sees isMounted === false and stops.' },
    { on: ['u1', 'u2', 'u3', 'v1', 'v2', 'v3'], txt: 'Next step (Lab 4): AbortController in the same cleanup also cancels the request itself.', d: 4.5 },
  ],
};
