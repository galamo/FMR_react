import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const RED = '#ff6b6b';
const GREEN = '#3ddc97';
const BLUE = '#5cc8ff';
const AMBER = '#ffb547';
const VIOLET = '#b18cff';

const clickFlow: FlowSpec = {
  title: 'Clicking “Japan”',
  lanes: [
    {
      label: '<a href="?country=jp">',
      c: RED,
      nodes: [
        { id: 'a1', label: 'Click', lines: ['default action', 'navigate'], c: BLUE },
        { id: 'a2', label: 'New document', lines: ['request HTML', 'JS, CSS again'], c: RED },
        { id: 'a3', label: 'Boot', lines: ['all modules run', 'React mounts'], c: AMBER },
        { id: 'a4', label: 'State lost', lines: ['note = ""', 'new load time ✗'], c: RED },
      ],
    },
    {
      label: '<Link to="/country/jp">',
      c: GREEN,
      nodes: [
        { id: 'b1', label: 'Click', lines: ['preventDefault', 'history push'], c: BLUE },
        { id: 'b2', label: 'Router', lines: ['location changed', 'match routes'], c: VIOLET },
        { id: 'b3', label: '<Routes>', lines: [':countryId = jp', '<CountryDetail/>'], c: GREEN },
        { id: 'b4', label: 'State kept', lines: ['note survives', 'same load time ✓'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['a1', 'b1'], txt: 'Same click. An <a> lets the browser navigate; <Link> intercepts it and pushes a history entry.' },
    { on: ['a2', 'a3'], p: [{ from: 'a1', c: RED }, { from: 'a2', c: AMBER }], txt: 'Plain link: the browser drops the page and loads a new document. Everything boots again.', d: 4.5 },
    { on: ['a4'], p: [{ from: 'a3', c: RED }], txt: 'Every useState starts over: the scratch note is empty and “Page loaded at” changes.' },
    { on: ['b2', 'b3'], p: [{ from: 'b1', label: 'push', c: VIOLET }, { from: 'b2', label: 'match', c: GREEN }], txt: 'Router: the location changes in memory. <Routes> picks the matching <Route> and useParams() reads jp.', d: 4.5 },
    { on: ['b4'], p: [{ from: 'b3', c: GREEN }], txt: 'Only the matched view swaps. Components outside <Routes> keep their state.' },
  ],
};

const matchFlow: FlowSpec = {
  title: 'Matching /country/xx',
  lanes: [
    {
      label: 'URL → Route → component',
      c: BLUE,
      nodes: [
        { id: 'm1', label: 'URL', lines: ['/country/xx'], c: BLUE },
        { id: 'm2', label: 'Route', lines: ['path=', '"/country/:countryId"'], c: VIOLET },
        { id: 'm3', label: 'useParams', lines: ["{ countryId: 'xx' }"], c: AMBER },
        { id: 'm4', label: 'getCountry', lines: ['undefined', '→ “Not found”'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['m1'], txt: 'Any id fits the pattern, even one that does not exist.' },
    { on: ['m2'], p: [{ from: 'm1', c: VIOLET }], txt: 'The dynamic segment :countryId matches “xx”.' },
    { on: ['m3'], p: [{ from: 'm2', c: AMBER }], txt: 'The component reads the value with useParams().' },
    { on: ['m4'], p: [{ from: 'm3', c: GREEN }], txt: 'The lookup fails, so the page shows “Not found” with a Back link. No redirect.' },
  ],
};

export function FlowPage() {
  return (
    <>
      <LabInfo
        what="Client-side routing with React Router: Routes, Route, Link and a URL parameter read with useParams(), compared with plain links that reload the whole page."
        steps={[
          'Without: type a scratch note, click Japan. The note is gone and “Page loaded at” changed (full reload). Same for Back.',
          'With: type a note, click Japan, then Back. The note stays and the load time does not change.',
          'With: edit the address bar to #/with-router/country/xx: “Not found” with a Back link.',
          'Use the browser Back/Forward buttons on the With page: the router follows history.',
        ]}
        files={[
          ['src/with/RouterApp.tsx', 'HashRouter + Routes'],
          ['src/with/CountryList.tsx', 'Link to /country/:id'],
          ['src/with/CountryDetail.tsx', 'useParams + getCountry'],
          ['src/without/ReloadApp.tsx', '<a href> + location.search'],
          ['src/data.ts', 'the five countries'],
        ]}
        notes={[
          'Plan change: HashRouter with basename "/with-router" instead of BrowserRouter, because the lab shell already owns the URL hash. The routes, links and params work the same way.',
          'Overlap: none of labs 1–8 use React Router. Lab 18 also uses React Router (as page navigation for the vitals demo).',
        ]}
      />
      <FlowDiagram spec={clickFlow} />
      <FlowDiagram spec={matchFlow} />
    </>
  );
}
