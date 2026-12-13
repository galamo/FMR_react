import type { FlowSpec } from '@shared/ui/FlowDiagram';

const RED = '#ff6b6b';
const GREEN = '#3ddc97';
const BLUE = '#5cc8ff';
const AMBER = '#ffb547';

export const transitionFlow: FlowSpec = {
  title: 'Click “Orders”, then “Contact” right away',
  lanes: [
    {
      label: 'Without: setTab is urgent',
      c: RED,
      nodes: [
        { id: 'a1', label: 'Click Orders', lines: ["setTab('orders')"], c: BLUE },
        { id: 'a2', label: 'Render', sub: 'blocking', lines: ['400 slow rows', '≈ 600 ms', 'page frozen'], c: RED },
        { id: 'a3', label: 'Commit Orders', lines: ['Orders flashes', 'on screen'], c: AMBER },
        { id: 'a4', label: 'Click Contact', sub: 'finally handled', lines: ['waited ~500 ms', 'in the queue'], c: RED },
      ],
    },
    {
      label: 'With: startTransition',
      c: GREEN,
      nodes: [
        { id: 'b1', label: 'Click Orders', lines: ['startTransition(', "  setTab('orders'))"], c: BLUE },
        { id: 'b2', label: 'isPending', lines: ['old tab stays', 'spinner on tab'], c: AMBER },
        { id: 'b3', label: 'Background', lines: ['render Orders', 'yields often'], c: AMBER },
        { id: 'b4', label: 'Click Contact', lines: ['handled now', 'Orders render', 'thrown away'], c: GREEN },
        { id: 'b5', label: 'Commit Contact', lines: ['never froze ✓'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['a1', 'b1'], txt: 'The user clicks the slow “Orders” tab.' },
    { on: ['a2'], p: [{ from: 'a1', label: 'sync', c: RED }], txt: 'Without: the update is urgent. React renders all 400 rows in one go; the page cannot react to anything.' },
    { on: ['a3', 'a4'], p: [{ from: 'a2', c: AMBER }, { from: 'a3', label: 'queued click', c: RED }], txt: 'Orders commits, and only then is the “Contact” click handled. The user saw a frozen page and a flash of the wrong tab.', d: 4.5 },
    { on: ['b2'], p: [{ from: 'b1', label: 'transition', c: AMBER }], txt: 'With: the update is a transition. isPending turns true right away; the old tab stays visible.' },
    { on: ['b3'], p: [{ from: 'b2', c: AMBER }], txt: 'React renders Orders in the background, yielding to the browser between components.' },
    { on: ['b4'], p: [{ from: 'b3', label: 'click!', c: GREEN }], txt: 'The “Contact” click is handled immediately. The unfinished Orders render is discarded.', d: 4 },
    { on: ['b5'], p: [{ from: 'b4', label: 'fast', c: GREEN }], txt: 'Contact commits. No freeze, no flash of Orders.' },
    { on: ['a1', 'a2', 'a3', 'a4', 'b1', 'b2', 'b3', 'b4', 'b5'], txt: 'useTransition: you mark the UPDATE as non-urgent. Use it for clicks that switch what the screen shows.', d: 5 },
  ],
};

export const bothFlow: FlowSpec = {
  title: 'Where each hook plugs in',
  lanes: [
    {
      label: 'useDeferredValue: at the value you READ',
      c: BLUE,
      nodes: [
        { id: 'd1', label: 'setQuery', lines: ['one state'], c: BLUE },
        { id: 'd2', label: 'Render', lines: ['query: new', 'deferred: old'], c: AMBER },
        { id: 'd3', label: 'Re-render', lines: ['deferred: new', 'background'], c: GREEN },
      ],
    },
    {
      label: 'useTransition: at the update you WRITE',
      c: GREEN,
      nodes: [
        { id: 't1', label: 'Handler', lines: ['setText(v)', 'startTransition(', '  setQuery(v))'], c: BLUE },
        { id: 't2', label: 'Urgent', lines: ['text: new', 'query: old'], c: AMBER },
        { id: 't3', label: 'Transition', lines: ['query: new', 'background'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['d1', 't1'], txt: 'Deferred: you call one setter as usual. Transition: you decide in the handler which update can wait.' },
    { on: ['d2', 't2'], p: [{ from: 'd1', c: AMBER }, { from: 't1', c: AMBER }], txt: 'Both: an urgent render first. The input is new, the slow part still sees the old value.' },
    { on: ['d3', 't3'], p: [{ from: 'd2', label: 'low priority', c: GREEN }, { from: 't2', label: 'low priority', c: GREEN }], txt: 'Both: a low-priority, interruptible render brings the slow part up to date.' },
    { on: ['d1', 'd2', 'd3', 't1', 't2', 't3'], txt: 'Same engine underneath. Pick by access: only the value → useDeferredValue; you own the setter → useTransition.', d: 5 },
  ],
};
