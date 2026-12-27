import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const red = '#ff6b6b';
const green = '#3ddc97';
const blue = '#5cc8ff';
const violet = '#b18cff';

const themeFlow: FlowSpec = {
  title: 'The user changes the theme',
  lanes: [
    {
      label: 'Without · deps: [orderId, theme]',
      c: red,
      nodes: [
        { id: 'a1', label: 'New theme', lines: ['render'], c: blue },
        { id: 'a2', label: 'Cleanup', lines: ['disconnect()'], c: red },
        { id: 'a3', label: 'Effect again', lines: ['connect()', 'wait…'], c: red },
        { id: 'a4', label: 'Message', lines: ['dark toast'], c: blue },
      ],
    },
    {
      label: 'With · useEffectEvent, deps: [orderId]',
      c: green,
      nodes: [
        { id: 'b1', label: 'New theme', lines: ['render'], c: blue },
        { id: 'b2', label: 'Effect Event', lines: ['sees theme: dark'], c: violet },
        { id: 'b3', label: 'Effect', lines: ['not touched', 'still connected'], c: green },
        { id: 'b4', label: 'Message', lines: ['dark toast'], c: blue },
      ],
    },
  ],
  steps: [
    { on: ['a1', 'b1'], txt: 'The user ticks “Dark messages”. The component renders with theme = "dark".' },
    { on: ['a2'], p: [{ from: 'a1', label: 'theme changed', c: red }], txt: 'Without: theme is in the deps, so React runs the cleanup. The chat disconnects.' },
    { on: ['a3'], p: [{ from: 'a2', c: red }], txt: 'The Effect runs again and opens a new connection. Messages sent in between are missed.' },
    { on: ['a4'], p: [{ from: 'a3', label: 'message', c: blue }], txt: 'The next toast is dark. Correct, but it cost a reconnect.' },
    { on: ['b2'], p: [{ from: 'b1', label: 'theme', c: violet }], txt: 'With: the Effect Event now sees the new theme. It is not a dependency.' },
    { on: ['b3'], txt: 'orderId did not change, so the Effect does not run. The connection stays open.' },
    { on: ['b2', 'b4'], p: [{ from: 'b3', label: 'message', c: green }], txt: 'A message arrives. The Effect calls onMessage, which reads the latest theme.' },
  ],
};

export function FlowPage() {
  return (
    <>
      <LabInfo
        what={<>An Effect has two kinds of values: the ones that must restart it, and the ones it only needs to read.</>}
        steps={[
          <>In <strong>Reconnects</strong>, tick “Dark messages” and watch the counter.</>,
          <>In <strong>Stale value</strong>, tick it again and wait for the next message.</>,
          <>In <strong>useEffectEvent</strong>, change the theme, then the order.</>,
        ]}
        files={[
          ['src/example/ReconnectingChat.tsx', 'theme in the deps'],
          ['src/example/StaleChat.tsx', 'theme left out, linter silenced'],
          ['src/example/EffectEventChat.tsx', 'theme read in an Effect Event'],
        ]}
      />
      <FlowDiagram spec={themeFlow} />
    </>
  );
}
