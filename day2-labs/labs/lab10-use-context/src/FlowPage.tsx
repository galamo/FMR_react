import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const red = '#ff6b6b';
const green = '#3ddc97';
const blue = '#5cc8ff';
const violet = '#b18cff';

const filterFlow: FlowSpec = {
  title: 'Follow the order filter: props vs. context',
  lanes: [
    {
      label: 'Without context · three levels of prop passing',
      c: red,
      nodes: [
        { id: 'parent', label: 'WithoutContext', lines: ['owns onlyOpen', 'passes 3 props'], c: red },
        { id: 'workspace', label: 'OrdersWorkspace', lines: ['forwards props', 'uses none'], c: red },
        { id: 'sidebar', label: 'OrdersSidebar', lines: ['forwards props', 'uses none'], c: red },
        { id: 'leaf', label: 'StatusToggle', lines: ['reads props', 'calls toggle'], c: blue },
      ],
    },
    {
      label: 'With context · tenant prop in, shared context value out',
      c: green,
      nodes: [
        { id: 'entry', label: 'WithContext', lines: ['receives tenant', 'wraps both branches'], c: blue },
        { id: 'provider', label: 'OrderFiltersProvider', lines: ['tenant (prop)', 'onlyOpen (state)', 'toggleOnlyOpen()'], c: violet },
        { id: 'readers', label: 'useOrderFilters()', lines: ['uses useContext', 'StatusToggle', 'OrderResults'], c: green },
      ],
    },
  ],
  steps: [
    { on: ['parent'], txt: 'WithoutContext owns onlyOpen. It passes tenant, onlyOpen and toggleOnlyOpen through the workspace branch.' },
    { on: ['workspace'], p: [{ from: 'parent', label: '3 props', c: red }], txt: 'Child: OrdersWorkspace receives the props and forwards them without using them.' },
    { on: ['sidebar'], p: [{ from: 'workspace', label: '3 props', c: red }], txt: 'Grandchild: OrdersSidebar forwards the same props again without using them.' },
    { on: ['leaf'], p: [{ from: 'sidebar', label: '3 props', c: red }], txt: 'Great-grandchild: StatusToggle finally uses the props. The results branch gets its own props from WithoutContext.' },
    { on: ['entry', 'provider'], p: [{ from: 'entry', label: 'tenant', c: blue }], txt: 'WithContext passes tenant as a normal prop to OrderFiltersProvider. The wrapper renders both branches as children.' },
    { on: ['provider', 'readers'], p: [{ from: 'provider', label: 'value', c: green }], txt: 'StatusToggle and OrderResults read the nearest provider via useContext. Workspace and Sidebar stay in the tree but forward no filter props.' },
    { on: ['readers', 'provider'], txt: 'Click Only open orders: StatusToggle calls toggleOnlyOpen from context. The function calls setOnlyOpen(previous => !previous) inside the provider.' },
    { on: ['provider', 'readers'], p: [{ from: 'provider', label: 'new value', c: green }], txt: 'React renders the consumers with the new context value. The button becomes pressed and OrderResults hides shipped orders.' },
    { on: ['entry', 'provider', 'readers'], p: [{ from: 'entry', label: 'Globex', c: blue }, { from: 'provider', label: 'new tenant', c: green }], txt: 'Switch to Globex: the new tenant prop goes into the context value. The provider stays mounted, so its Only open orders state stays on.' },
  ],
};

export function FlowPage() {
  return (
    <>
      <LabInfo
        what={<>The layout stays the same. What changes is how the deep button and the separate results branch get shared data.</>}
        steps={[
          <>In <strong>Without</strong>, click “Only open orders” and trace the three props through the workspace and sidebar.</>,
          <>In <strong>With</strong>, click the same button. The provider owns the state; both consumers see its new value.</>,
          <>Switch the tenant to Globex while the filter is on. The provider receives a new prop without resetting its state.</>,
        ]}
        files={[
          ['src/example/WithoutContext.tsx', 'State and callback threaded down through two layout components.'],
          ['src/example/WithContext.tsx', 'The wrapper and two consumers, with prop-free layout components.'],
          ['src/example/OrderFiltersProvider.tsx', 'createContext, the React 19 provider, useContext and the state update.'],
        ]}
        notes={[
          <>Context makes the value available to descendants. It does not own state by itself, and it does not make intermediate components immune to re-rendering.</>,
        ]}
      />
      <FlowDiagram spec={filterFlow} />
    </>
  );
}
