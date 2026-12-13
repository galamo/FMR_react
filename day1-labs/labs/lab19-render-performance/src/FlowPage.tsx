import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const RED = '#ff6b6b';
const GREEN = '#3ddc97';
const BLUE = '#5cc8ff';
const AMBER = '#ffb547';
const VIOLET = '#b18cff';

const filterFlow: FlowSpec = {
  title: 'Typing “12”: transition vs debounce',
  lanes: [
    {
      label: 'startTransition',
      c: GREEN,
      nodes: [
        { id: 't1', label: 'Key “1”', lines: ["setQuery('1')", 'startTransition(', '  setFiltered)'], c: BLUE },
        { id: 't2', label: 'Urgent render', lines: ['input = “1”', 'list memo skip'], c: GREEN },
        { id: 't3', label: 'Key “2”', lines: ['interrupts the', 'list render'], c: AMBER },
        { id: 't4', label: 'List', lines: ['renders for “12”', 'as soon as idle'], c: GREEN },
      ],
    },
    {
      label: 'debounce (300 ms)',
      c: VIOLET,
      nodes: [
        { id: 'd1', label: 'Key “1”', lines: ['setQuery', 'emit("1")', 'timer starts'], c: BLUE },
        { id: 'd2', label: 'Key “2”', lines: ['emit("12")', 'timer restarts'], c: AMBER },
        { id: 'd3', label: '300 ms pause', lines: ['setDebounced', '("12")'], c: VIOLET },
        { id: 'd4', label: 'List', lines: ['renders once'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['t1', 'd1'], txt: 'The user types “1”. Both inputs update their own query state at once.' },
    { on: ['t2'], p: [{ from: 't1', label: 'urgent', c: GREEN }], txt: 'Transition: the urgent render paints the input; the memo’d list is skipped.' },
    { on: ['t3', 't4'], p: [{ from: 't2', c: AMBER }, { from: 't3', label: 'background', c: GREEN }], txt: 'The list renders in the background and is interrupted by the next key. No fixed wait: “Pending” flashes.', d: 4.5 },
    { on: ['d2'], p: [{ from: 'd1', label: '< 300 ms', c: AMBER }], txt: 'Debounce: “2” arrives before 300 ms, so the timer restarts.' },
    { on: ['d3', 'd4'], p: [{ from: 'd2', label: 'pause', c: VIOLET }, { from: 'd3', c: GREEN }], txt: 'After a 300 ms pause the list renders once. The delay is the point (good for network calls).', d: 4.5 },
  ],
};

const memoFlow: FlowSpec = {
  title: '“Parent ticks” with 20 rows',
  lanes: [
    {
      label: 'Plain rows + inline onSelect',
      c: RED,
      nodes: [
        { id: 'p1', label: 'setTicks', lines: ['parent state'], c: BLUE },
        { id: 'p2', label: 'Parent render', lines: ['onSelect = new', 'function each row'], c: AMBER },
        { id: 'p3', label: 'Rows', lines: ['20 × render ✗'], c: RED },
      ],
    },
    {
      label: 'memo(Row) + useCallback',
      c: GREEN,
      nodes: [
        { id: 'm1', label: 'setTicks', lines: ['parent state'], c: BLUE },
        { id: 'm2', label: 'Parent render', lines: ['onSelect: same', '(useCallback)'], c: AMBER },
        { id: 'm3', label: 'Rows', lines: ['props equal', '0 renders ✓'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['p1', 'm1'], txt: 'A state change that has nothing to do with the rows.' },
    { on: ['p2', 'p3'], p: [{ from: 'p1', c: AMBER }, { from: 'p2', c: RED }], txt: 'Without memo, every child renders. With an inline callback, even memo would see a “new” prop.', d: 4.5 },
    { on: ['m2', 'm3'], p: [{ from: 'm1', c: AMBER }, { from: 'm2', label: 'compare', c: GREEN }], txt: 'useCallback keeps onSelect identical; memo sees equal props and skips every row.', d: 4.5 },
  ],
};

export function FlowPage() {
  return (
    <>
      <LabInfo
        what="Three tools for render performance: a transition keeps the input responsive while React renders a big list, debounce waits for a pause and renders once, and memo + useCallback skip rows whose props did not change."
        steps={[
          'Without: type fast in “Filter (blocking)”: keystroke → screen is hundreds of ms.',
          'Without: type “0012” quickly in the broken debounce: “List updates” goes up by 4.',
          'Without: click Parent ticks: every row’s render count goes up.',
          'With: type fast in the transition input: it keeps up and “Pending” flashes. The debounce updates once after the pause. Ticks leave all row counts unchanged.',
        ]}
        files={[
          ['src/TransitionFilter.tsx', 'startTransition vs blocking'],
          ['src/DebouncedFilter.tsx', 'useMemo(() => debounce(…)) vs re-created each render'],
          ['src/debounce.ts', '15-line debounce with cancel'],
          ['src/SelectableList.tsx', 'useCallback + memo(Row) vs plain rows'],
          ['src/ItemList.tsx', '3000 rows at ~0.1 ms each, memo’d'],
        ]}
        notes={[
          'Overlap: Lab 8 (useTransition) and Lab 7 (useDeferredValue) cover transitions in depth; Lab 4 has a useDebouncedValue hook; Lab 10 shows memo render counters.',
        ]}
      />
      <FlowDiagram spec={filterFlow} />
      <FlowDiagram spec={memoFlow} />
    </>
  );
}
