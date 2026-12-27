import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const red = '#ff6b6b';
const green = '#3ddc97';
const blue = '#5cc8ff';
const violet = '#b18cff';

const flow: FlowSpec = {
  title: 'Three requests for one page',
  lanes: [
    {
      label: 'Without · await, await, await',
      c: red,
      nodes: [
        { id: 'a1', label: 'users', lines: ['800 ms'], c: red },
        { id: 'a2', label: 'posts', lines: ['800 ms'], c: red },
        { id: 'a3', label: 'details', lines: ['700 ms'], c: red },
        { id: 'a4', label: 'Page ready', lines: ['about 2300 ms'], c: blue },
      ],
    },
    {
      label: 'With · Promise.all',
      c: green,
      nodes: [
        { id: 'b1', label: 'Start', lines: ['three requests', 'together'], c: blue },
        { id: 'b2', label: 'In parallel', lines: ['users 800', 'posts 800', 'details 700'], c: violet },
        { id: 'b3', label: 'Page ready', lines: ['about 800 ms'], c: green },
      ],
    },
  ],
  steps: [
    { on: ['a1', 'b1'], txt: 'The page opens.' },
    { on: ['b2'], p: [{ from: 'b1', c: violet }], txt: 'With: the three requests start together.' },
    { on: ['a2', 'b3'], p: [{ from: 'a1', c: red }, { from: 'b2', c: green }], txt: 'After 800 ms the second page is ready. The first page only now asks for posts.' },
    { on: ['a3'], p: [{ from: 'a2', c: red }], txt: 'Then it asks for details.' },
    { on: ['a4'], p: [{ from: 'a3', c: blue }], txt: 'Ready after about 2300 ms. No request was slow. The order was.' },
  ],
};

export function FlowPage() {
  return (
    <>
      <LabInfo
        what={<>“It is slow” has at least five different reasons. Each one looks different in the tools, and each one has a different fix.</>}
        steps={[
          <>Open each <strong>Without</strong> page with the tool from <strong>Which tool?</strong> and find the sign.</>,
          <>Open the matching <strong>With</strong> page and check that the sign is gone.</>,
        ]}
        files={[
          ['src/example/LongTaskPages.tsx', 'a long task'],
          ['src/example/WaterfallPages.tsx', 'a request waterfall (needs the course API)'],
          ['src/example/BundlePages.tsx', 'a heavy bundle'],
          ['src/example/RenderPages.tsx', 'excess renders'],
          ['Lab 10a, CLS pages', 'layout shifts'],
        ]}
      />
      <FlowDiagram spec={flow} />
    </>
  );
}
