import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const green = '#3ddc97';
const blue = '#5cc8ff';
const amber = '#ffb547';
const violet = '#b18cff';

const flow: FlowSpec = {
  title: 'Field finds the problem, lab explains it',
  lanes: [
    {
      label: 'Field · real users',
      c: blue,
      nodes: [
        { id: 'a1', label: 'Users', lines: ['phones, slow', 'networks'], c: blue },
        { id: 'a2', label: 'web-vitals', lines: ['onLCP onINP', 'onCLS'], c: violet },
        { id: 'a3', label: 'Your server', lines: ['all the visits'], c: amber },
        { id: 'a4', label: 'p75', lines: ['LCP on phones', 'is poor'], c: green },
      ],
    },
    {
      label: 'Lab · your computer',
      c: green,
      nodes: [
        { id: 'b1', label: 'Same case', lines: ['slow phone', 'slow network'], c: amber },
        { id: 'b2', label: 'Lighthouse', lines: ['one visit,', 'fixed conditions'], c: violet },
        { id: 'b3', label: 'Fix', lines: ['change one thing', 'measure again'], c: green },
        { id: 'b4', label: 'Ship', lines: ['watch the field', 'again'], c: blue },
      ],
    },
  ],
  steps: [
    { on: ['a1'], txt: 'Real people open your page, on devices you do not have.' },
    { on: ['a2'], p: [{ from: 'a1', c: violet }], txt: 'web-vitals measures inside each browser.' },
    { on: ['a3'], p: [{ from: 'a2', label: 'sendBeacon', c: amber }], txt: 'When the page is hidden, the values go to your server.' },
    { on: ['a4'], p: [{ from: 'a3', c: green }], txt: 'p75 by page and device shows where the problem is.' },
    { on: ['b1'], txt: 'Now copy that case in the lab: same page, slow CPU, slow network.' },
    { on: ['b2'], p: [{ from: 'b1', c: violet }], txt: 'Lighthouse and DevTools show the reason, in conditions you can repeat.' },
    { on: ['b3'], p: [{ from: 'b2', c: green }], txt: 'Change one thing and run it again.' },
    { on: ['b4'], p: [{ from: 'b3', c: blue }], txt: 'Ship it. Only the field can say that users feel the difference.' },
  ],
};

export function FlowPage() {
  return (
    <>
      <LabInfo
        what={<>Lab data is one visit that you control. Field data is all the visits that you do not control. You need both.</>}
        steps={[
          <>Open <strong>One lab run</strong>. Would you ship?</>,
          <>Open <strong>1,000 visits</strong>. Compare the median and p75, then choose Phone.</>,
          <>Run Lighthouse on this lab. The commands are in the README.</>,
        ]}
        files={[
          ['src/example/visits.ts', 'the simulated visits, and percentile()'],
          ['src/example/pages.tsx', 'one run against 1,000 visits'],
        ]}
      />
      <FlowDiagram spec={flow} />
    </>
  );
}
