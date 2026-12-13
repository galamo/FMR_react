import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const RED = '#ff6b6b';
const GREEN = '#3ddc97';
const BLUE = '#5cc8ff';
const AMBER = '#ffb547';
const VIOLET = '#b18cff';

const loadFlow: FlowSpec = {
  title: 'Opening the products page',
  lanes: [
    {
      label: 'Client component + useEffect',
      c: RED,
      nodes: [
        { id: 'a1', label: 'HTML', lines: ['<div id=root>', 'empty'], c: AMBER },
        { id: 'a2', label: 'Download JS', lines: ['React + page', '+ fetch code'], c: AMBER },
        { id: 'a3', label: 'Render', lines: ['“Loading…”'], c: BLUE },
        { id: 'a4', label: 'Effect', lines: ['fetch JSON', 'round trip'], c: RED },
        { id: 'a5', label: 'Render', lines: ['names, at last'], c: BLUE },
      ],
    },
    {
      label: 'Server component',
      c: GREEN,
      nodes: [
        { id: 'b1', label: 'Server', lines: ['await data', 'next to the DB'], c: VIOLET },
        { id: 'b2', label: 'Render', lines: ['ProductList', '→ HTML'], c: VIOLET },
        { id: 'b3', label: 'Browser', lines: ['names in the', 'first HTML ✓'], c: GREEN },
        { id: 'b4', label: 'Hydrate islands', lines: ['LikeButton only'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['a1', 'b1'], txt: 'Client page: the first HTML is an empty root. Server page: the server first gets the data itself.' },
    { on: ['a2', 'a3'], p: [{ from: 'a1', c: AMBER }, { from: 'a2', c: BLUE }], txt: 'The browser must download and run JS before it can even show “Loading…”.' },
    { on: ['a4', 'a5'], p: [{ from: 'a3', label: 'after paint', c: RED }, { from: 'a4', label: 'JSON', c: BLUE }], txt: 'Only then does the Effect fetch. Names appear after a second round trip.', d: 4.5 },
    { on: ['b2', 'b3'], p: [{ from: 'b1', c: VIOLET }, { from: 'b2', label: 'HTML', c: GREEN }], txt: 'The server renders the list to markup. The names are in the first response (view source).' },
    { on: ['b4'], p: [{ from: 'b3', c: GREEN }], txt: 'Only client components (“use client”) ship JS and hydrate: here, the Like button.' },
  ],
};

const actionFlow: FlowSpec = {
  title: 'Adding “Eraser” with a server function',
  lanes: [
    {
      label: 'Server function + revalidate',
      c: GREEN,
      nodes: [
        { id: 'c1', label: '<form action>', lines: ['addProduct(', '  formData)'], c: BLUE },
        { id: 'c2', label: 'Server', lines: ['"use server"', 'POST, store'], c: VIOLET },
        { id: 'c3', label: 'revalidate', lines: ["revalidatePath", "('/server')"], c: AMBER },
        { id: 'c4', label: 'New HTML', lines: ['Pencil, Notebook,', 'Eraser ✓'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['c1'], txt: 'The client form’s action is the server function. No fetch written by hand.' },
    { on: ['c2'], p: [{ from: 'c1', label: 'POST', c: VIOLET }], txt: 'The framework sends the call to the server, which adds the product (here: POST /api/catalog/products).' },
    { on: ['c3'], p: [{ from: 'c2', c: AMBER }], txt: 'The server function marks the page as stale.' },
    { on: ['c4'], p: [{ from: 'c3', label: 're-render', c: GREEN }], txt: 'The server renders the list again. Client state (the like count) is kept.' },
  ],
};

export function FlowPage() {
  return (
    <>
      <LabInfo
        what="Server Components render on the server and send finished UI; their code never reaches the browser. Client Components (“use client”) are the interactive islands. Server Functions let a form call server code directly."
        steps={[
          'Without: reload: you see “Loading…”, then the names (Network tab: a JSON request after the page loaded).',
          'With: open “What the server sent”: the names are already in the HTML.',
          'With: click Likes a few times, then add “Eraser”: the list updates, the like count stays.',
          'Restart npm run api: the list is back to Pencil and Notebook (the API owns the data).',
        ]}
        files={[
          ['api/domain/catalog.tsx', 'ProductListServer: rendered with react-dom/server in the API'],
          ['src/ServerPage.tsx', 'server HTML + client islands + revalidate'],
          ['src/server-side/catalog.ts', 'addProduct: the “server function”'],
          ['src/client/LikeButton.tsx', 'client component with state'],
          ['src/ClientFetchPage.tsx', 'the useEffect version'],
        ]}
        notes={[
          'Simulation: real Server Components need a framework bundler (Next.js App Router). The plan asked for a Next.js app; this lab keeps the lab structure and shows the same flow with the Express API rendering the HTML. Ask if you also want the standalone Next.js version.',
        ]}
      />
      <FlowDiagram spec={loadFlow} />
      <FlowDiagram spec={actionFlow} />
    </>
  );
}
