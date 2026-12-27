import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const red = '#ff6b6b';
const green = '#3ddc97';
const blue = '#5cc8ff';
const violet = '#b18cff';

const inpFlow: FlowSpec = {
  title: 'One click, until the user sees something',
  lanes: [
    {
      label: 'Without · one long handler',
      c: red,
      nodes: [
        { id: 'a1', label: 'Click', lines: ['interaction starts'], c: blue },
        { id: 'a2', label: 'Input delay', lines: ['main thread busy?'], c: violet },
        { id: 'a3', label: 'Processing', lines: ['all the work', 'nothing painted'], c: red },
        { id: 'a4', label: 'Presentation', lines: ['layout, paint'], c: blue },
      ],
    },
    {
      label: 'With · yieldToMain()',
      c: green,
      nodes: [
        { id: 'b1', label: 'Click', lines: ['interaction starts'], c: blue },
        { id: 'b2', label: 'Processing', lines: ['show "Working…"', 'yield'], c: green },
        { id: 'b3', label: 'Presentation', lines: ['the user sees it', 'INP ends here'], c: green },
        { id: 'b4', label: 'Small pieces', lines: ['work, yield,', 'work, yield'], c: violet },
      ],
    },
  ],
  steps: [
    { on: ['a1', 'b1'], txt: 'The user clicks. The INP clock starts.' },
    { on: ['a2'], p: [{ from: 'a1', c: violet }], txt: 'Input delay: the time until your handler can start.' },
    { on: ['a3'], p: [{ from: 'a2', c: red }], txt: 'Processing duration: all the event handlers. Here it holds all the work.' },
    { on: ['a4'], p: [{ from: 'a3', c: blue }], txt: 'Presentation delay: until the next frame is on the screen. The clock stops.' },
    { on: ['b2'], p: [{ from: 'b1', c: green }], txt: 'With: the handler only shows a status, then gives the thread back.' },
    { on: ['b3'], p: [{ from: 'b2', c: green }], txt: 'The browser paints at once. The interaction is over, and it was fast.' },
    { on: ['b4'], p: [{ from: 'b3', c: violet }], txt: 'The same work continues in small pieces, and other clicks can get in between.' },
  ],
};

export function FlowPage() {
  return (
    <>
      <LabInfo
        what={<>Three metrics, three questions. LCP: is it loaded? INP: does it answer? CLS: does it stay still?</>}
        steps={[
          <>Open each <strong>Without</strong> page, press “Reload and measure again”, and read the panel.</>,
          <>Open the matching <strong>With</strong> page, reload, and compare the same field.</>,
          <>Say which field told you where the time went.</>,
        ]}
        files={[
          ['src/example/LcpPages.tsx', 'the image is found late, or at once'],
          ['src/example/InpPages.tsx', 'one slow button for each part of INP'],
          ['src/example/ClsPages.tsx', 'a banner without and with a reserved box'],
          ['shared/perf/vitalsPanel.tsx', 'web-vitals/attribution, live'],
        ]}
        notes={['The values belong to the page load, not to the lab page. Reload before you compare.']}
      />
      <FlowDiagram spec={inpFlow} />
    </>
  );
}
