import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const RED = '#ff6b6b';
const GREEN = '#3ddc97';
const BLUE = '#5cc8ff';
const AMBER = '#ffb547';
const VIOLET = '#b18cff';

const toggleFlow: FlowSpec = {
  title: 'Clicking “Mark done”: imperative vs declarative',
  lanes: [
    {
      label: 'Imperative (DOM by hand)',
      c: RED,
      nodes: [
        { id: 'i1', label: 'Click', lines: ['listener on', 'this button'], c: BLUE },
        { id: 'i2', label: 'Mutate data', lines: ['task.done = true'], c: AMBER },
        { id: 'i3', label: 'Patch the row', lines: ['span.style = …', 'button.text = …'], c: AMBER },
        { id: 'i4', label: 'Counter?', lines: ['forgot to update', '“Open tasks: 1”', 'is now wrong ✗'], c: RED },
      ],
    },
    {
      label: 'Declarative (React)',
      c: GREEN,
      nodes: [
        { id: 'd1', label: 'Click', lines: ['onToggle(id)'], c: BLUE },
        { id: 'd2', label: 'setTasks', lines: ['new array', 'one task copied'], c: VIOLET },
        { id: 'd3', label: 'Render', lines: ['App(state)', 'openCount derived', 'TaskList(tasks)'], c: GREEN },
        { id: 'd4', label: 'Commit', lines: ['React patches', 'only what changed', 'row + counter ✓'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['i1', 'd1'], txt: 'The user clicks “Mark done” on a row. Both versions get a click event.' },
    { on: ['i2'], p: [{ from: 'i1', c: AMBER }], txt: 'Imperative: the handler changes the data object directly…' },
    { on: ['i3'], p: [{ from: 'i2', c: AMBER }], txt: '…and then must find and patch every DOM node that shows it: the text style, the button label.' },
    { on: ['i4'], p: [{ from: 'i3', label: 'forgot', c: RED }], txt: 'Any place it forgets stays stale. Here the “Open tasks” counter is never updated.', d: 4.5 },
    { on: ['d2'], p: [{ from: 'd1', label: 'event', c: VIOLET }], txt: 'Declarative: the handler only describes the change: a new tasks array with one task flipped.' },
    { on: ['d3'], p: [{ from: 'd2', label: 're-render', c: GREEN }], txt: 'React calls App again. The JSX describes the WHOLE screen for that state, counter included.', d: 4 },
    { on: ['d4'], p: [{ from: 'd3', label: 'diff', c: GREEN }], txt: 'React compares the new description with the old one and patches only the changed DOM nodes.' },
    { on: ['i1', 'i2', 'i3', 'i4', 'd1', 'd2', 'd3', 'd4'], txt: 'UI = f(state). You never write “update the counter”: the counter is a function of the tasks.', d: 5 },
  ],
};

const dataFlow: FlowSpec = {
  title: 'Data down, events up',
  lanes: [
    {
      label: 'Who owns what',
      c: BLUE,
      nodes: [
        { id: 'a1', label: 'App', sub: 'owns state', lines: ['tasks', 'showList', 'title (draft)'], c: VIOLET },
        { id: 'a2', label: 'TaskList', sub: 'props', lines: ['tasks', 'onToggle'], c: BLUE },
        { id: 'a3', label: 'TaskItem', sub: 'props', lines: ['id, title, done', 'onToggle'], c: BLUE },
      ],
    },
    {
      label: 'What happens on toggle',
      c: GREEN,
      nodes: [
        { id: 'b1', label: 'TaskItem', lines: ['onToggle(id)'], c: BLUE },
        { id: 'b2', label: 'App', lines: ['setTasks(prev =>', '  prev.map(…))'], c: VIOLET },
        { id: 'b3', label: 'Re-render', lines: ['new props flow', 'down again'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['a1'], txt: 'App is the single owner of the tasks and the show/hide flag. Children never copy them into their own state.' },
    { on: ['a2', 'a3'], p: [{ from: 'a1', label: 'props', c: BLUE }, { from: 'a2', label: 'props', c: BLUE }], txt: 'Data flows down as props. TaskItem gets one task’s fields, not the whole array.' },
    { on: ['b1'], txt: 'A child cannot change the parent’s state. It calls the callback it was given: onToggle(id).' },
    { on: ['b2'], p: [{ from: 'b1', label: 'event up', c: VIOLET }], txt: 'App updates with the functional form, so it always starts from the latest array.' },
    { on: ['b3'], p: [{ from: 'b2', c: GREEN }], txt: 'React re-renders App; the new props flow down. One direction, easy to follow.' },
  ],
};

export function FlowPage() {
  return (
    <>
      <LabInfo
        what={
          <>
            The same Tasks screen written twice. <strong>Without</strong>: imperative DOM code that must update every affected node by hand.{' '}
            <strong>With</strong>: React components where the screen is a function of state (props, state, events, conditional render,
            composition).
          </>
        }
        steps={[
          'Without: click “Mark done” on “Write the agenda”. The row strikes through but “Open tasks” still says 1.',
          'With: do the same. The counter drops to 0, because it is derived during render.',
          'With: add “Ship notes”, mark it done, hide the list, show it again: the same rows come back.',
          'With: submit an empty title: nothing happens.',
        ]}
        files={[
          ['src/imperative/ImperativeTasks.tsx', 'DOM built and patched by hand'],
          ['src/declarative/TasksApp.tsx', 'owns tasks + showList, derives the counter'],
          ['src/declarative/TaskList.tsx', 'maps tasks, key = task.id'],
          ['src/declarative/TaskItem.tsx', 'one row; calls onToggle(id)'],
        ]}
        notes={['Related: Lab 1 (React alignment) covers the same rules (derived data, one owner, stable keys) on an order widget.']}
      />
      <FlowDiagram spec={toggleFlow} />
      <FlowDiagram spec={dataFlow} />
    </>
  );
}
