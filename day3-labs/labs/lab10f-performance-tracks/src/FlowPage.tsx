import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const red = '#ff6b6b';
const green = '#3ddc97';
const blue = '#5cc8ff';
const amber = '#ffb547';
const violet = '#b18cff';

const flow: FlowSpec = {
  title: 'One click on the Scheduler track',
  lanes: [
    {
      label: 'Without · setState in a layout Effect',
      c: red,
      nodes: [
        { id: 'a1', label: 'Render', lines: ['old count'], c: blue },
        { id: 'a2', label: 'Commit', lines: ['layout Effect', 'calls setCount'], c: amber },
        { id: 'a3', label: 'Cascade', lines: ['Cascading Update'], c: red },
        { id: 'a4', label: 'Render again', lines: ['right count'], c: red },
      ],
    },
    {
      label: 'With · calculated while rendering',
      c: green,
      nodes: [
        { id: 'b1', label: 'Update', lines: ['the click'], c: blue },
        { id: 'b2', label: 'Render', lines: ['right count'], c: violet },
        { id: 'b3', label: 'Commit', lines: ['page is changed'], c: amber },
        { id: 'b4', label: 'Paint', lines: ['done'], c: green },
      ],
    },
  ],
  steps: [
    { on: ['a1', 'b1'], txt: 'The user clicks the checkbox.' },
    { on: ['a2'], p: [{ from: 'a1', c: amber }], txt: 'Without: React commits a render with the old count, and the layout Effect calls setCount.' },
    { on: ['a3'], p: [{ from: 'a2', c: red }], txt: 'The track shows Cascading Update, with the name of the component.' },
    { on: ['a4'], p: [{ from: 'a3', c: red }], txt: 'The slow component renders a second time, before the browser can paint.' },
    { on: ['b2'], p: [{ from: 'b1', c: violet }], txt: 'With: the first render already has the right count.' },
    { on: ['b3', 'b4'], p: [{ from: 'b2', c: amber }, { from: 'b3', c: green }], txt: 'One commit, one paint, half the time.' },
  ],
};

export function FlowPage() {
  return (
    <>
      <LabInfo
        what={<>React writes its own tracks in the browser’s Performance panel, next to the network, your JavaScript and the paint.</>}
        steps={[
          <>Record the four buttons in <strong>Four kinds of work</strong>.</>,
          <>Record one click in <strong>Two renders</strong>, then in <strong>One render</strong>.</>,
          <>Record three letters in <strong>Two priorities</strong>.</>,
        ]}
        files={[['src/example/pages.tsx', 'all the examples']]}
        notes={['The tracks are on by default in development. React Developer Tools is not needed for them.']}
      />
      <FlowDiagram spec={flow} />
    </>
  );
}
