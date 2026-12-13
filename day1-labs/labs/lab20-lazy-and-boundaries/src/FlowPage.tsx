import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const RED = '#ff6b6b';
const GREEN = '#3ddc97';
const BLUE = '#5cc8ff';
const AMBER = '#ffb547';
const VIOLET = '#b18cff';

const lazyFlow: FlowSpec = {
  title: '“Show details”, then “Crash details”',
  lanes: [
    {
      label: 'Static import, no boundary',
      c: RED,
      nodes: [
        { id: 'a1', label: 'Startup', lines: ['details code in', 'main bundle'], c: AMBER },
        { id: 'a2', label: 'Show', lines: ['renders at once'], c: BLUE },
        { id: 'a3', label: 'Crash', lines: ['throw during', 'render'], c: RED },
        { id: 'a4', label: 'Nothing catches', lines: ['root unmounts', 'white screen ✗'], c: RED },
      ],
    },
    {
      label: 'lazy + Suspense + ErrorBoundary',
      c: GREEN,
      nodes: [
        { id: 'b1', label: 'Startup', lines: ['no details code'], c: GREEN },
        { id: 'b2', label: 'Show', lines: ['import() chunk', '“Loading details…”'], c: AMBER },
        { id: 'b3', label: 'Crash', lines: ['throw during', 'render'], c: RED },
        { id: 'b4', label: 'Boundary', lines: ['“Details failed.”', 'neighbor stays ✓'], c: GREEN },
        { id: 'b5', label: 'Retry', lines: ['resetKey++', 'crash = false'], c: VIOLET },
      ],
    },
  ],
  steps: [
    { on: ['a1', 'b1'], txt: 'Static import: the details code ships with the page. lazy(): it is a separate chunk, not loaded yet.' },
    { on: ['a2'], p: [{ from: 'a1', c: BLUE }], txt: 'Without: “Show details” renders immediately (the code was already paid for).' },
    { on: ['b2'], p: [{ from: 'b1', label: 'import()', c: AMBER }], txt: 'With: the first render requests the chunk; Suspense shows “Loading details…” around the panel only.' },
    { on: ['a3', 'a4'], p: [{ from: 'a2', c: RED }, { from: 'a3', label: 'bubbles up', c: RED }], txt: 'Without: the render error bubbles to the root. React removes the whole tree.', d: 4.5 },
    { on: ['b3', 'b4'], p: [{ from: 'b2', c: RED }, { from: 'b3', label: 'caught', c: GREEN }], txt: 'With: the nearest ErrorBoundary catches it and shows its fallback in place of the details section only.', d: 4.5 },
    { on: ['b5'], p: [{ from: 'b4', label: 'Retry', c: VIOLET }], txt: 'Retry changes resetKey; the boundary clears its error and renders the panel again.' },
  ],
};

const catchFlow: FlowSpec = {
  title: 'What an error boundary does NOT catch',
  lanes: [
    {
      label: 'Render error',
      c: GREEN,
      nodes: [
        { id: 'r1', label: 'Render', lines: ['throw new Error', '(render failed)'], c: RED },
        { id: 'r2', label: 'getDerivedState', lines: ['FromError', 'hasError: true'], c: GREEN },
        { id: 'r3', label: 'Fallback', lines: ['caught ✓'], c: GREEN },
      ],
    },
    {
      label: 'Event handler error',
      c: AMBER,
      nodes: [
        { id: 'e1', label: 'onClick', lines: ['throw new Error', '(click failed)'], c: RED },
        { id: 'e2', label: 'Boundary?', lines: ['not involved:', 'not rendering'], c: AMBER },
        { id: 'e3', label: 'try / catch', lines: ['handle it in', 'the handler'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['r1', 'e1'], txt: 'Two errors: one while rendering, one inside a click handler.' },
    { on: ['r2', 'r3'], p: [{ from: 'r1', c: GREEN }, { from: 'r2', c: GREEN }], txt: 'Boundaries catch errors thrown while React renders their children.' },
    { on: ['e2', 'e3'], p: [{ from: 'e1', c: AMBER }, { from: 'e2', label: 'your job', c: GREEN }], txt: 'A click handler runs outside rendering, so the boundary never sees it. Catch it yourself.', d: 4.5 },
  ],
};

export function FlowPage() {
  return (
    <>
      <LabInfo
        what="React.lazy splits a feature into its own chunk, Suspense shows a fallback while it loads, an error boundary keeps a crash local to that feature, and use() handles data Suspense (not to be confused with code splitting)."
        steps={[
          'Without: Show details, then Crash details: the whole page disappears (“white screen”).',
          'With: Show details (Network tab: a DetailsPanel request), Crash details: only that section says “Details failed.” Retry brings it back.',
          'With: Throw in click: the message appears, the details section is untouched.',
          'With: the data line becomes “Loaded with use()” after ~700 ms.',
          'Run npx vite build labs/lab20-lazy-and-boundaries --config vite.config.ts: dist/assets has a separate DetailsPanel chunk.',
        ]}
        files={[
          ['src/WithBoundaries.tsx', 'lazy + Suspense + ErrorBoundary + try/catch in a handler'],
          ['src/ErrorBoundary.tsx', 'the class (resetKey)'],
          ['src/DetailsPanel.tsx', 'the lazy chunk (throws when crash is true)'],
          ['src/DataText.tsx', 'use(detailsPromise) vs useEffect'],
          ['src/WithoutBoundaries.tsx', 'static import, no feature boundary'],
        ]}
        notes={['Overlap: Lab 6 (use(), Suspense & lazy loading) covers React.lazy per sub-route and use(promise); this lab adds the error boundary.']}
      />
      <FlowDiagram spec={lazyFlow} />
      <FlowDiagram spec={catchFlow} />
    </>
  );
}
