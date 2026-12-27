import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const red = '#ff6b6b';
const green = '#3ddc97';
const blue = '#5cc8ff';
const violet = '#b18cff';

const tabFlow: FlowSpec = {
  title: 'Leave a tab, then come back',
  lanes: [
    {
      label: 'Without · {open && <Tab />}',
      c: red,
      nodes: [
        { id: 'a1', label: 'Tab open', lines: ['draft: "Half a sen"', '1 connection'], c: blue },
        { id: 'a2', label: 'Unmount', lines: ['Effects cleaned', 'state destroyed', 'DOM removed'], c: red },
        { id: 'a3', label: 'New mount', lines: ['draft: ""', 'starts from zero'], c: red },
      ],
    },
    {
      label: 'With · <Activity mode="hidden">',
      c: green,
      nodes: [
        { id: 'b1', label: 'Tab open', lines: ['draft: "Half a sen"', '1 connection'], c: blue },
        { id: 'b2', label: 'Hidden', lines: ['Effects cleaned', 'state kept', 'DOM kept'], c: violet },
        { id: 'b3', label: 'Visible again', lines: ['draft: "Half a sen"', 'Effects run again'], c: green },
      ],
    },
  ],
  steps: [
    { on: ['a1', 'b1'], txt: 'Both tabs hold a half-typed note and one open connection.' },
    { on: ['a2'], p: [{ from: 'a1', label: 'switch tab', c: red }], txt: 'Without: React unmounts the tab. Effects are cleaned up, then the state and the DOM are thrown away.' },
    { on: ['a3'], p: [{ from: 'a2', label: 'come back', c: red }], txt: 'Coming back mounts a new tab. The draft is empty.' },
    { on: ['b2'], p: [{ from: 'b1', label: 'switch tab', c: violet }], txt: 'With: React sets display: none and cleans up the Effects. The state and the DOM stay.' },
    { on: ['b3'], p: [{ from: 'b2', label: 'come back', c: green }], txt: 'Coming back shows the same DOM with the same draft, and the Effects run again.' },
  ],
};

export function FlowPage() {
  return (
    <>
      <LabInfo
        what={<>What React destroys and what it keeps when a tab leaves the screen.</>}
        steps={[
          <>In <strong>Without</strong>, filter the orders by “ada”, type a note, switch tabs, and come back.</>,
          <>Do the same in <strong>With</strong>. Watch the connection monitor while the live feed is hidden.</>,
          <>In <strong>Pre-render</strong>, wait a few seconds before you open the two reports.</>,
          <>In <strong>Media trap</strong>, play the music and hide the panel, with and without the checkbox.</>,
        ]}
        files={[
          ['src/example/WithoutActivity.tsx', 'conditional rendering with &&'],
          ['src/example/WithActivity.tsx', 'the same tabs inside Activity'],
          ['src/example/tabs.tsx', 'the tab components, shared by both versions'],
          ['src/example/PrerenderPage.tsx', 'use() + Suspense inside a hidden Activity'],
          ['src/example/MediaTrapPage.tsx', 'pause in a useLayoutEffect cleanup'],
        ]}
        notes={[
          <>In development, Strict Mode runs each new Effect twice, so the connection log shows an extra connect and disconnect.</>,
        ]}
      />
      <FlowDiagram spec={tabFlow} />
    </>
  );
}
