import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const red = '#ff6b6b';
const green = '#3ddc97';
const blue = '#5cc8ff';
const amber = '#ffb547';
const violet = '#b18cff';

const flow: FlowSpec = {
  title: 'From a slow render to a report',
  lanes: [
    {
      label: 'withProfiler(UsersTable)',
      c: blue,
      nodes: [
        { id: 'a1', label: 'HOC', lines: ['same props', 'adds an id'], c: violet },
        { id: 'a2', label: 'Monitor', lines: ['<Profiler>', 'inside'], c: blue },
        { id: 'a3', label: 'Is it slow?', lines: ['actualDuration', '> threshold'], c: amber },
        { id: 'a4', label: 'onSlow', lines: ['UsersTable', 'update, 40 ms'], c: red },
      ],
    },
  ],
  steps: [
    { on: ['a1'], txt: 'withProfiler returns a new component. It has the same props, and passes them on.' },
    { on: ['a2'], p: [{ from: 'a1', c: blue }], txt: 'It puts the real component inside PerformanceMonitor, which holds the Profiler.' },
    { on: ['a3'], p: [{ from: 'a2', label: '6 values', c: amber }], txt: 'After each commit, the monitor compares actualDuration with the limit.' },
    { on: ['a4'], p: [{ from: 'a3', label: 'yes', c: red }], txt: 'Too slow: it is reported. Fast renders stay silent.' },
    { on: ['a1', 'a2'], p: [{ from: 'a1', c: green }], txt: 'The page only writes <MeasuredUsers />. It does not know that it is measured.' },
  ],
};

export function FlowPage() {
  return (
    <>
      <LabInfo
        what={<>Reading six numbers by hand does not scale. A small wrapper reports only the slow renders.</>}
        steps={[
          <>Open <strong>Copied callbacks</strong> and find the wrong limit in the code.</>,
          <>Open <strong>PerformanceMonitor</strong> and press Users twice.</>,
          <>Open <strong>withProfiler</strong> and find the name in React DevTools.</>,
        ]}
        files={[
          ['src/example/PerformanceMonitor.tsx', 'the wrapper component'],
          ['src/example/withProfiler.tsx', 'the higher-order component'],
          ['src/example/ProductionPage.tsx', 'is profiling on in this build?'],
        ]}
      />
      <FlowDiagram spec={flow} />
    </>
  );
}
