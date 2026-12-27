'use client';

import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';

const red = '#ff6b6b';
const green = '#3ddc97';
const blue = '#5cc8ff';
const violet = '#b18cff';

const spec: FlowSpec = {
  title: 'Open the orders page',
  lanes: [
    {
      label: 'Without · client only',
      c: red,
      nodes: [
        { id: 'a1', label: 'Empty HTML', lines: ['<div id="root">'], c: red },
        { id: 'a2', label: 'JavaScript', lines: ['download', 'render'], c: blue },
        { id: 'a3', label: 'Fetch', lines: ['Loading…'], c: red },
        { id: 'a4', label: 'Orders', lines: ['render again'], c: green },
      ],
    },
    {
      label: 'With · Server Components',
      c: green,
      nodes: [
        { id: 'b1', label: 'Server', lines: ['await db', 'run component'], c: violet },
        { id: 'b2', label: 'HTML', lines: ['orders visible'], c: green },
        { id: 'b3', label: 'Payload + JS', lines: ['only the filter', 'needs JS'], c: blue },
        { id: 'b4', label: 'Hydration', lines: ['filter works'], c: green },
      ],
    },
  ],
  steps: [
    { on: ['a1', 'b1'], txt: 'The user opens the page. The client version sends an empty page. The server version reads the database first.' },
    { on: ['a2', 'b2'], p: [{ from: 'a1', c: red }, { from: 'b1', label: 'HTML', c: green }], txt: 'Without: the browser downloads JavaScript. With: the orders are already in the HTML.' },
    { on: ['a3'], p: [{ from: 'a2', label: 'GET /api/orders', c: red }], txt: 'Without: only now can the component ask for data. The user sees Loading…' },
    { on: ['a4'], p: [{ from: 'a3', c: green }], txt: 'Without: the orders appear after the second trip.' },
    { on: ['b3'], p: [{ from: 'b2', label: 'RSC payload', c: blue }], txt: 'With: the browser gets the payload and the code of the Client Components. Server Component code is never sent.' },
    { on: ['b4'], p: [{ from: 'b3', label: 'hydrate', c: green }], txt: 'React connects its event handlers to the existing HTML. That is hydration. Now the filter works.' },
  ],
};

export function Flow() {
  return <FlowDiagram spec={spec} />;
}
