import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const green = '#3ddc97';
const blue = '#5cc8ff';
const amber = '#ffb547';
const violet = '#b18cff';

const flow: FlowSpec = {
  title: 'Measure, identify, optimize, measure again',
  lanes: [
    {
      label: 'One round',
      c: blue,
      nodes: [
        { id: 'a1', label: 'Measure', lines: ['same data', 'same action', 'several runs'], c: blue },
        { id: 'a2', label: 'Identify', lines: ['the biggest one', 'and why'], c: amber },
        { id: 'a3', label: 'Optimize', lines: ['one change', 'only one'], c: violet },
        { id: 'a4', label: 'Measure', lines: ['the same way', 'keep it or undo'], c: green },
      ],
    },
  ],
  steps: [
    { on: ['a1'], txt: 'Type the same word, over the same 10,000 users, three times. Take the middle result.' },
    { on: ['a2'], p: [{ from: 'a1', label: 'baseline', c: amber }], txt: 'The Profiler shows the slowest part, and why it rendered.' },
    { on: ['a3'], p: [{ from: 'a2', label: 'one reason', c: violet }], txt: 'Change one thing. With two changes you do not know which one helped.' },
    { on: ['a4'], p: [{ from: 'a3', c: green }], txt: 'Measure in the same way. No clear difference? Undo the change.' },
    { on: ['a1', 'a2', 'a3', 'a4'], txt: 'Still too slow? Go around again, with the new biggest one.' },
  ],
};

export function FlowPage() {
  return (
    <>
      <LabInfo
        what={<>One screen, four steps. After each step the same script types the same word, and the result goes into one table.</>}
        steps={[
          <>Open <strong>Baseline</strong> and press the measure button.</>,
          <>Do the same in the three other steps, and read the table.</>,
          <>Stop the server, run <code>npm run lab10h:compiler</code>, and measure the baseline again.</>,
        ]}
        files={[
          ['src/example/steps.tsx', 'the four versions'],
          ['src/example/measure.ts', 'the script that types'],
          ['src/example/parts.tsx', 'the chart, the full list and the virtual list'],
        ]}
        notes={['memo, useDeferredValue and the virtual list are here only to be measured. React Compiler and virtual lists are taught in Module 11.']}
      />
      <FlowDiagram spec={flow} />
    </>
  );
}
