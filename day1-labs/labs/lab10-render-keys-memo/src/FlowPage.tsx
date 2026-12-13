import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const RED = '#ff6b6b';
const GREEN = '#3ddc97';
const BLUE = '#5cc8ff';
const AMBER = '#ffb547';

const keysFlow: FlowSpec = {
  title: '“Move to top” on Gamma (note typed in Gamma)',
  lanes: [
    {
      label: 'key = index',
      c: RED,
      nodes: [
        { id: 'a1', label: 'Before', lines: ['key 0 → Alpha', 'key 2 → Gamma', '  note: "hi"'], c: BLUE },
        { id: 'a2', label: 'setItems', lines: ['[Gamma, Alpha,', ' Beta, …]'], c: AMBER },
        { id: 'a3', label: 'Diff by key', lines: ['key 0 → Gamma', 'same key 0', '= same component'], c: AMBER },
        { id: 'a4', label: 'Result', lines: ['note "hi" stays', 'in slot 2 (Beta)', 'wrong row ✗'], c: RED },
      ],
    },
    {
      label: 'key = item.id',
      c: GREEN,
      nodes: [
        { id: 'b1', label: 'Before', lines: ['key a → Alpha', 'key c → Gamma', '  note: "hi"'], c: BLUE },
        { id: 'b2', label: 'setItems', lines: ['[Gamma, Alpha,', ' Beta, …]'], c: AMBER },
        { id: 'b3', label: 'Diff by key', lines: ['key c moved', 'to position 0', '= move, reuse'], c: GREEN },
        { id: 'b4', label: 'Result', lines: ['note "hi" moves', 'with Gamma ✓'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['a1', 'b1'], txt: 'Each row keeps its own note in useState. You type “hi” in Gamma.' },
    { on: ['a2', 'b2'], p: [{ from: 'a1', c: AMBER }, { from: 'b1', c: AMBER }], txt: '“Move to top”: the parent puts Gamma first in a new array and re-renders.' },
    { on: ['a3'], p: [{ from: 'a2', label: 'match keys', c: AMBER }], txt: 'Index keys: position 0 still has key 0, so React keeps the component (and its state) that was at slot 0…' },
    { on: ['a4'], p: [{ from: 'a3', c: RED }], txt: '…and only changes its props. The state “hi” stays in the slot; it now sits next to Beta.', d: 4.5 },
    { on: ['b3'], p: [{ from: 'b2', label: 'match keys', c: GREEN }], txt: 'Id keys: React finds key “c” at a new position and MOVES that component.' },
    { on: ['b4'], p: [{ from: 'b3', c: GREEN }], txt: 'The note travels with Gamma. Keys say which component is which.' },
    { on: ['a1', 'a2', 'a3', 'a4', 'b1', 'b2', 'b3', 'b4'], txt: 'State belongs to a position + key. Use a stable id for lists that reorder, insert or delete.', d: 5 },
  ],
};

const memoFlow: FlowSpec = {
  title: 'Parent re-renders: plain child vs memo child',
  lanes: [
    {
      label: 'Plain child',
      c: RED,
      nodes: [
        { id: 'p1', label: 'setCount', lines: ['parent state'], c: BLUE },
        { id: 'p2', label: 'Parent renders', lines: ['<PlainChild', '  label="Alpha" />'], c: AMBER },
        { id: 'p3', label: 'Child renders', lines: ['always', 'renders.current++'], c: RED },
      ],
    },
    {
      label: 'memo(MemoChildBase)',
      c: GREEN,
      nodes: [
        { id: 'm1', label: 'setCount', lines: ['parent state'], c: BLUE },
        { id: 'm2', label: 'Parent renders', lines: ['<MemoChild', '  label="Alpha" />'], c: AMBER },
        { id: 'm3', label: 'Compare props', lines: ['label same?', 'Object.is → skip'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['p1', 'm1'], txt: '“Parent count” changes state that the child does not use.' },
    { on: ['p2', 'm2'], p: [{ from: 'p1', c: AMBER }, { from: 'm1', c: AMBER }], txt: 'The parent function runs again and creates the child element again.' },
    { on: ['p3'], p: [{ from: 'p2', label: 'render', c: RED }], txt: 'By default React renders every child of a component that rendered.' },
    { on: ['m3'], p: [{ from: 'm2', label: 'props?', c: GREEN }], txt: 'memo compares each prop with Object.is. Same label → React skips the child.', d: 4 },
    { on: ['p1', 'p2', 'p3', 'm1', 'm2', 'm3'], txt: 'memo only helps with stable props: an inline object or function is new on every render.', d: 5 },
  ],
};

export function FlowPage() {
  return (
    <>
      <LabInfo
        what="What causes a re-render, how keys decide reuse versus remount, why a ref does not render, what Strict Mode does in development, and what memo skips."
        steps={[
          'Without: type a note in Gamma, click Gamma’s “Move to top”. The note stays in the old slot (index keys).',
          'Without: in “Row declared inside the parent”, type notes, then move any row. Every note disappears: the rows remounted.',
          'With: repeat the first step. The note follows Gamma.',
          'Compare → State vs ref: click “Increment ref” three times (console shows 3), screen still 0. Click “Increment state”: now it shows 3.',
          'Open the console on load: “keys effect”, “keys cleanup”, “keys effect” is Strict Mode, on purpose.',
        ]}
        files={[
          ['src/KeysDemo.tsx', 'KeyedRow (outside), InlineRowBug (inside), key switch'],
          ['src/StateRefDemo.tsx', 'useState vs useRef'],
          ['src/MemoDemo.tsx', 'PlainChild vs memo(MemoChildBase), render counters'],
        ]}
        notes={['Overlap: Lab 2 (Rendering and diffing) already covers index vs id keys, remount by type change, Strict Mode and render counting on the task board.']}
      />
      <FlowDiagram spec={keysFlow} />
      <FlowDiagram spec={memoFlow} />
    </>
  );
}
