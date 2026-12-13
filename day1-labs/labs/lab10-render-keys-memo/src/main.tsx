import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Intro } from '@shared/ui/LabInfo';
import { LabShell, type LabRoute } from '@shared/ui/LabShell';
import { FlowPage } from './FlowPage';
import { InlineRowBug, KeysDemo } from './KeysDemo';
import { MemoDemo } from './MemoDemo';
import { StateRefDemo } from './StateRefDemo';

const routes: LabRoute[] = [
  {
    path: 'without-stable-keys',
    label: 'Index keys, inline row, no memo',
    group: 'Without',
    render: () => (
      <>
        <Intro kind="without" title="Without stable identity">
          <ul>
            <li>
              <strong>Keys</strong>: <code>key=&#123;index&#125;</code>. Type a note in Gamma, move Gamma to the top: the note stays in slot 3.
            </li>
            <li>
              <strong>Inline row</strong>: the row component is declared inside the parent, so each parent render creates a new type and remounts all
              rows.
            </li>
            <li>
              <strong>No memo</strong>: “Parent count” re-renders the child every time.
            </li>
          </ul>
        </Intro>
        <KeysDemo mode="index" />
        <InlineRowBug />
        <MemoDemo withMemo={false} />
      </>
    ),
  },
  {
    path: 'with-stable-keys',
    label: 'Id keys, row outside, memo',
    group: 'With',
    render: () => (
      <>
        <Intro kind="with" title="With stable identity">
          <code>key=&#123;item.id&#125;</code> and a row component declared at module level: the note follows its row. <code>memo</code> skips the child
          when its <code>label</code> prop did not change: compare the two counters.
        </Intro>
        <KeysDemo mode="id" />
        <MemoDemo withMemo />
      </>
    ),
  },
  {
    path: 'compare',
    label: 'Plan screen + state vs ref',
    group: 'Compare',
    render: () => (
      <>
        <Intro kind="info" title="All three sections, as in the plan">
          Flip <strong>Use index as key</strong> to switch between the two behaviors live. Open the console once on load to see the Strict Mode
          effect / cleanup / effect sequence.
        </Intro>
        <KeysDemo />
        <StateRefDemo />
        <MemoDemo withMemo />
      </>
    ),
  },
  { path: 'flow', label: 'How it runs', group: 'Flow', render: () => <FlowPage /> },
];

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabShell title="Lab 10 · Keys, refs, Strict Mode, memo" subtitle="What causes a re-render, reuse versus remount, a ref versus state" routes={routes} />
  </StrictMode>,
);
