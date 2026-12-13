import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const RED = '#ff6b6b';
const GREEN = '#3ddc97';
const BLUE = '#5cc8ff';
const AMBER = '#ffb547';
const VIOLET = '#b18cff';

const raceFlow: FlowSpec = {
  title: 'Click “Slow”, then “All” within a second',
  lanes: [
    {
      label: 'No abort, copied state',
      c: RED,
      nodes: [
        { id: 'a1', label: 'Slow', lines: ['GET ?query=slow', '2000 ms'], c: BLUE },
        { id: 'a2', label: 'All', lines: ['GET ?query=all', '400 ms'], c: BLUE },
        { id: 'a3', label: 'All answers', lines: ['setData(all)', 'Alpha Beta Gamma'], c: GREEN },
        { id: 'a4', label: 'Slow answers', lines: ['setData(slow)', 'flips back ✗'], c: RED },
      ],
    },
    {
      label: 'useNotes: abort + keyed result',
      c: GREEN,
      nodes: [
        { id: 'b1', label: 'Slow', lines: ['controller₁', 'GET ?query=slow'], c: BLUE },
        { id: 'b2', label: 'All', lines: ['cleanup →', 'abort(controller₁)'], c: VIOLET },
        { id: 'b3', label: 'All answers', lines: ['key matches', 'setResult ✓'], c: GREEN },
        { id: 'b4', label: 'Slow?', lines: ['AbortError →', 'no setState ✓'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['a1', 'b1'], txt: 'The user clicks “Slow”. The Effect starts a 2-second request.' },
    { on: ['a2'], p: [{ from: 'a1', label: 'click', c: BLUE }], txt: 'Without: “All” starts a second request. The first one is still alive.' },
    { on: ['a3', 'a4'], p: [{ from: 'a2', label: '400 ms', c: GREEN }, { from: 'a3', label: 'late', c: RED }], txt: '“All” answers first, then the slow answer lands and replaces it. The commit log ends with “slow”.', d: 4.5 },
    { on: ['b2'], p: [{ from: 'b1', label: 'deps changed', c: VIOLET }], txt: 'With: the query changed, so React runs the cleanup, which aborts the slow request.' },
    { on: ['b3'], p: [{ from: 'b2', c: GREEN }], txt: '“All” answers; its key matches the current query, so it is stored.' },
    { on: ['b4'], p: [{ from: 'b3', label: 'aborted', c: GREEN }], txt: 'The slow fetch rejects with AbortError. The hook ignores it. Only “all” is committed.' },
  ],
};

const statesFlow: FlowSpec = {
  title: 'One owner, five render states',
  lanes: [
    {
      label: 'useNotes(query) → NotesPanel',
      c: GREEN,
      nodes: [
        { id: 's1', label: 'loading', lines: ['result is for', 'another key', '→ “Loading…”'], c: AMBER },
        { id: 's2', label: 'error', lines: ['→ “Error: …”', 'no list'], c: RED },
        { id: 's3', label: 'empty', lines: ['data = []', '→ “No notes.”'], c: BLUE },
        { id: 's4', label: 'list', lines: ['data has rows', '→ <ul>'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['s1'], txt: 'Loading wins: while a request is in flight, the previous list is NOT shown.' },
    { on: ['s2'], p: [{ from: 's1', label: 'Broken', c: RED }], txt: 'An error replaces the list; it is never shown next to old data.' },
    { on: ['s3'], p: [{ from: 's2', label: 'Empty', c: BLUE }], txt: 'Empty is a successful answer with []. Different from null (“no answer yet”).' },
    { on: ['s4'], p: [{ from: 's3', label: 'All', c: GREEN }], txt: 'Rows render straight from the hook. The panel keeps no copy of its own.' },
  ],
};

export function FlowPage() {
  return (
    <>
      <LabInfo
        what="Server data has exactly one owner (a hook) and four visible states: loading, error, empty and rows. A late answer must never replace a newer one: the request is aborted in the Effect cleanup."
        steps={[
          'Without: click All, then Empty: the old list stays visible (“No notes.” never appears).',
          'Without: click Broken: the error shows on top of the previous list.',
          'Without: click Slow, then All within one second: All shows, then the list flips to the slow answer. The commit log ends with “slow”.',
          'With: the same clicks: Loading… between each, “No notes.”, the error alone, and the commit log ends with “all”.',
          'Watch the Network tab (and the npm run api terminal): the slow request is cancelled.',
        ]}
        files={[
          ['src/api.ts', 'fetchNotes(query, signal) → GET /api/notes'],
          ['src/useNotes.ts', 'useNotes (abort + keyed result) and the naive version'],
          ['src/NotesPanel.tsx', 'renders from the hook vs a copied list'],
          ['api/routes.ts', 'the /api/notes endpoint (400 / 2000 ms, broken → 500)'],
        ]}
        notes={[
          'Overlap: Lab 5 (race conditions) shows the same “late answer wins” bug with an isMounted flag; Lab 4 shows AbortController in a search box.',
          'Plan change: fetchNotes calls the lab API instead of a setTimeout in the browser, so the requests and the abort are visible in DevTools.',
        ]}
      />
      <FlowDiagram spec={raceFlow} />
      <FlowDiagram spec={statesFlow} />
    </>
  );
}
