import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const red = '#ff6b6b';
const green = '#3ddc97';
const blue = '#5cc8ff';
const violet = '#b18cff';

const flow: FlowSpec = {
  title: 'The user types one letter',
  lanes: [
    {
      label: 'Without · 130 ms in every commit',
      c: red,
      nodes: [
        { id: 'a1', label: 'setSearch', lines: ['state at the top'], c: blue },
        { id: 'a2', label: 'UsersTable', lines: ['35 ms', 'needs the text'], c: green },
        { id: 'a3', label: 'Chart', lines: ['85 ms', 'nothing changed'], c: red },
        { id: 'a4', label: 'Commit', lines: ['130 ms'], c: red },
      ],
    },
    {
      label: 'With memo · 36 ms in every commit',
      c: green,
      nodes: [
        { id: 'b1', label: 'setSearch', lines: ['state at the top'], c: blue },
        { id: 'b2', label: 'UsersTable', lines: ['35 ms', 'needs the text'], c: green },
        { id: 'b3', label: 'Chart', lines: ['same props', 'skipped'], c: violet },
        { id: 'b4', label: 'Commit', lines: ['36 ms'], c: green },
      ],
    },
  ],
  steps: [
    { on: ['a1', 'b1'], txt: 'One letter changes the state of the dashboard.' },
    { on: ['a2', 'b2'], p: [{ from: 'a1', c: green }, { from: 'b1', c: green }], txt: 'The table uses the text, so it must render.' },
    { on: ['a3'], p: [{ from: 'a2', c: red }], txt: 'Without: the chart renders too, only because its parent did.' },
    { on: ['a4'], p: [{ from: 'a3', c: red }], txt: 'The commit takes 130 ms, and most of it was for nothing.' },
    { on: ['b3'], p: [{ from: 'b2', c: violet }], txt: 'With memo: the props are the same, so React skips the chart.' },
    { on: ['b4'], p: [{ from: 'b3', c: green }], txt: 'The commit takes 36 ms. The Profiler shows the difference.' },
  ],
};

export function FlowPage() {
  return (
    <>
      <LabInfo
        what={<>The Profiler records commits. For each commit it shows what rendered, for how long, and why.</>}
        steps={[
          <>Read <strong>Read the Profiler</strong> once.</>,
          <>Record five letters in <strong>All parts render</strong>.</>,
          <>Record the same five letters in <strong>Only what changed</strong>, and compare.</>,
        ]}
        files={[
          ['src/example/dashboards.tsx', 'the same dashboard, without and with memo'],
          ['src/example/parts.tsx', 'the five parts and their fake cost'],
          ['shared/perf/renderLog.tsx', 'the Commits panel in the page'],
        ]}
        notes={['The times are fake but stable. The Commits panel shows the same story when React Developer Tools is not installed.']}
      />
      <FlowDiagram spec={flow} />
    </>
  );
}
