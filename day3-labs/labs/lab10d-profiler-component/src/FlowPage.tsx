import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const green = '#3ddc97';
const blue = '#5cc8ff';
const amber = '#ffb547';
const violet = '#b18cff';

const flow: FlowSpec = {
  title: 'Where each value comes from',
  lanes: [
    {
      label: '<Profiler id="OrdersList" onRender={onRender}>',
      c: blue,
      nodes: [
        { id: 'a1', label: 'Update', lines: ['a row is selected', 'phase: update'], c: blue },
        { id: 'a2', label: 'Render', lines: ['startTime', '2 of 10 rows'], c: violet },
        { id: 'a3', label: 'Commit', lines: ['commitTime', 'page is changed'], c: amber },
        { id: 'a4', label: 'onRender', lines: ['actual: 16 ms', 'base: 80 ms'], c: green },
      ],
    },
  ],
  steps: [
    { on: ['a1'], txt: 'State changed inside the Profiler. phase is "update". The first time it would be "mount".' },
    { on: ['a2'], p: [{ from: 'a1', c: violet }], txt: 'React starts to render: this moment is startTime. memo skips eight rows.' },
    { on: ['a3'], p: [{ from: 'a2', c: amber }], txt: 'React changes the page: this moment is commitTime.' },
    { on: ['a4'], p: [{ from: 'a3', c: green }], txt: 'React calls onRender. actualDuration: two rows, 16 ms. baseDuration: all ten rows, 80 ms.' },
  ],
};

export function FlowPage() {
  return (
    <>
      <LabInfo
        what={<>React has a built-in component, <code>Profiler</code>, that calls your function with six values after every commit inside it.</>}
        steps={[
          <>Open <strong>Every field</strong> and press the three buttons.</>,
          <>Open <strong>No memo</strong> and select a few rows. Compare actual and base.</>,
          <>Open <strong>memo</strong> and do the same.</>,
        ]}
        files={[
          ['src/example/FieldsPage.tsx', 'the six values, and all three phases'],
          ['src/example/MemoPages.tsx', 'actualDuration against baseDuration'],
        ]}
        notes={['In a normal production build, onRender is never called. Lab 10e shows the profiling build.']}
      />
      <FlowDiagram spec={flow} />
    </>
  );
}
