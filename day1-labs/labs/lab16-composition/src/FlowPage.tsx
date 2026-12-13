import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const RED = '#ff6b6b';
const GREEN = '#3ddc97';
const BLUE = '#5cc8ff';
const AMBER = '#ffb547';
const VIOLET = '#b18cff';

const slotFlow: FlowSpec = {
  title: 'New requirement: a list AND a button inside the Actions card',
  lanes: [
    {
      label: 'Configuration props',
      c: RED,
      nodes: [
        { id: 'a1', label: 'Request', lines: ['list + button', 'in the body'], c: BLUE },
        { id: 'a2', label: 'Edit Panel', lines: ['add items?,', 'renderItem?,', 'secondaryLabel?'], c: AMBER },
        { id: 'a3', label: 'Every caller', lines: ['re-tested', 'API keeps growing'], c: RED },
      ],
    },
    {
      label: 'children slot',
      c: GREEN,
      nodes: [
        { id: 'b1', label: 'Request', lines: ['list + button', 'in the body'], c: BLUE },
        { id: 'b2', label: 'Edit the caller', lines: ['<Panel title=…>', '  <ul>…</ul>', '  <Button/>'], c: GREEN },
        { id: 'b3', label: 'Panel', lines: ['unchanged ✓', 'renders children'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['a1', 'b1'], txt: 'Product wants a list and a button inside one card.' },
    { on: ['a2', 'a3'], p: [{ from: 'a1', c: AMBER }, { from: 'a2', c: RED }], txt: 'Props API: the shared component must learn about every possible body. Each change touches all its users.', d: 4.5 },
    { on: ['b2', 'b3'], p: [{ from: 'b1', c: GREEN }, { from: 'b2', label: 'children', c: GREEN }], txt: 'Slot API: the caller just passes different JSX. Panel never changes.', d: 4.5 },
  ],
};

const contextFlow: FlowSpec = {
  title: 'Theme toggle: drilling vs context (React 19 shorthand)',
  lanes: [
    {
      label: 'Props through every layer',
      c: RED,
      nodes: [
        { id: 'p1', label: 'Page', lines: ['useState(theme)'], c: VIOLET },
        { id: 'p2', label: 'Toolbar', lines: ['theme, toggle', '(forwarded)'], c: AMBER },
        { id: 'p3', label: 'ToolbarRow', lines: ['uses them'], c: BLUE },
      ],
    },
    {
      label: '<ThemeContext value={…}>',
      c: GREEN,
      nodes: [
        { id: 'c1', label: 'ThemeProvider', lines: ['useState(theme)', '<ThemeContext', '  value=…>'], c: VIOLET },
        { id: 'c2', label: 'Any depth', lines: ['Panel, Table…', 'no theme props'], c: GREEN },
        { id: 'c3', label: 'ThemeToggle', lines: ['use(ThemeContext)'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['p1', 'c1'], txt: 'Both versions keep the theme in one useState at the top.' },
    { on: ['p2', 'p3'], p: [{ from: 'p1', label: 'props', c: AMBER }, { from: 'p2', label: 'props', c: AMBER }], txt: 'Drilling: every component in between must accept and pass theme + toggle.' },
    { on: ['c2', 'c3'], p: [{ from: 'c1', label: 'context', c: GREEN }, { from: 'c2', label: 'context', c: GREEN }], txt: 'Context: the toggle reads it wherever it is. React 19: <ThemeContext value> and use(ThemeContext).', d: 4.5 },
  ],
};

export function FlowPage() {
  return (
    <>
      <LabInfo
        what="Composition instead of configuration: a children slot, a UI package (MUI) instead of homemade buttons and tables, React 19 ref as a normal prop, and the <Context value> provider shorthand."
        steps={[
          'Without: read ConfigPanel’s props in src/without/ConfiguredPage.tsx and imagine adding a list to the body.',
          'Without: inspect the “table” in DevTools: only divs.',
          'With: click Ping (it is a child, not a prop), Focus title (ref as a prop), and Theme: light (context).',
          'With: delete the Ping button from ComposedPage.tsx: the Actions card renders an empty body, no type error in Panel.',
        ]}
        files={[
          ['src/with/Panel.tsx', 'MUI Card + children slot'],
          ['src/with/PeopleTable.tsx', 'MUI Table'],
          ['src/with/TextField.tsx', 'ref as a prop, no forwardRef'],
          ['src/with/theme/', 'ThemeContext, ThemeProvider (<ThemeContext value>), ThemeToggle (use)'],
          ['src/without/ConfiguredPage.tsx', 'prop-configured panel, div table, forwardRef, drilling'],
        ]}
        notes={[
          'Overlap: Lab 1 uses children/slots on the order summary, and Lab 3 shows ref as a prop on a typed Button. Lab 13 shows the same context pattern for settings.',
          'Plan change: “Ping” shows “pong” on the page instead of alert(), so the demo never blocks the browser.',
        ]}
      />
      <FlowDiagram spec={slotFlow} />
      <FlowDiagram spec={contextFlow} />
    </>
  );
}
