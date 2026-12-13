import type { FlowSpec } from '@shared/ui/FlowDiagram';

const RED = '#ff6b6b';
const GREEN = '#3ddc97';
const BLUE = '#5cc8ff';
const AMBER = '#ffb547';

export const deferredFlow: FlowSpec = {
  title: 'One keystroke, with and without useDeferredValue',
  lanes: [
    {
      label: 'Without: one urgent render',
      c: RED,
      nodes: [
        { id: 'a1', label: 'Keystroke', lines: ["setQuery('wi')"], c: BLUE },
        { id: 'a2', label: 'Render', sub: 'blocking', lines: ['input + 250', 'slow rows', '≈ 300 ms'], c: RED },
        { id: 'a3', label: 'Paint', lines: ["'wi' appears", 'late'], c: AMBER },
        { id: 'a4', label: 'Next key', lines: ['was waiting', 'in the queue'], c: RED },
      ],
    },
    {
      label: 'With: urgent render + background render',
      c: GREEN,
      nodes: [
        { id: 'b1', label: 'Keystroke', lines: ["setQuery('wi')"], c: BLUE },
        { id: 'b2', label: 'Urgent', lines: ["query = 'wi'", "deferred = 'w'", 'list: memo skip'], c: GREEN },
        { id: 'b3', label: 'Paint', lines: ["'wi' appears", 'now ✓'], c: GREEN },
        { id: 'b4', label: 'Background', lines: ["deferred = 'wi'", 'slow list', 'interruptible'], c: AMBER },
        { id: 'b5', label: 'Paint list', lines: ['stale → fresh'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['a1', 'b1'], txt: 'The user types a letter. Both versions call setQuery.' },
    { on: ['a2'], p: [{ from: 'a1', label: 'sync', c: RED }], txt: 'Without: React renders the input AND the slow list in one go. The main thread is busy for ≈ 300 ms.' },
    { on: ['a3', 'a4'], p: [{ from: 'a2', c: AMBER }, { from: 'a3', label: 'queued', c: RED }], txt: 'Only then can the browser paint the letter. Keys typed meanwhile wait in the queue: the input stutters.', d: 4.5 },
    { on: ['b2'], p: [{ from: 'b1', label: 'urgent', c: GREEN }], txt: 'With: the urgent render uses the OLD deferred value. SlowResults is memo’d with an unchanged prop, so it is skipped.', d: 4.5 },
    { on: ['b3'], p: [{ from: 'b2', label: 'fast', c: GREEN }], txt: 'The input paints right away.' },
    { on: ['b4'], p: [{ from: 'b3', label: 'then', c: AMBER }], txt: 'React starts a background render with deferred = query. It yields to the browser between rows.', d: 4 },
    { on: ['b5'], p: [{ from: 'b4', label: 'done', c: GREEN }], txt: 'If no new key arrives, the fresh list is committed. If one does, this render is thrown away and restarted.', d: 4.5 },
    { on: ['a1', 'a2', 'a3', 'a4', 'b1', 'b2', 'b3', 'b4', 'b5'], txt: 'useDeferredValue = "show this value late if rendering it is slow". No fixed delay, unlike debounce.', d: 5 },
  ],
};
