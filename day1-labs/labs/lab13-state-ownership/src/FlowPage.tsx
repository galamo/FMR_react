import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const RED = '#ff6b6b';
const GREEN = '#3ddc97';
const BLUE = '#5cc8ff';
const AMBER = '#ffb547';
const VIOLET = '#b18cff';

const derivedFlow: FlowSpec = {
  title: 'Typing “15” in Max minutes',
  lanes: [
    {
      label: 'Copied into state + useEffect',
      c: RED,
      nodes: [
        { id: 'a1', label: 'Keystroke', lines: ["setMax('15')"], c: BLUE },
        { id: 'a2', label: 'Render 1', lines: ['max = 15', 'list = OLD', 'total = OLD'], c: RED },
        { id: 'a3', label: 'Effect', lines: ['setVisible(…)', 'setTotal(…)'], c: AMBER },
        { id: 'a4', label: 'Render 2', lines: ['now in sync'], c: AMBER },
      ],
    },
    {
      label: 'Derived during render',
      c: GREEN,
      nodes: [
        { id: 'b1', label: 'Keystroke', lines: ["setMax('15')"], c: BLUE },
        { id: 'b2', label: 'Render', lines: ['visible = filter', 'total = sum', 'in sync ✓'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['a1', 'b1'], txt: 'The only real input is the text in the field.' },
    { on: ['a2'], p: [{ from: 'a1', c: RED }], txt: 'Copied state: the first render shows the new number with the OLD list and total.' },
    { on: ['a3', 'a4'], p: [{ from: 'a2', label: 'after paint', c: AMBER }, { from: 'a3', label: 'again', c: AMBER }], txt: 'The Effect copies the values and triggers a second render. Two renders, one frame out of sync.', d: 4.5 },
    { on: ['b2'], p: [{ from: 'b1', label: 'one render', c: GREEN }], txt: 'Derived: filter and sum during render. One render, always consistent, nothing to sync.' },
  ],
};

const contextFlow: FlowSpec = {
  title: 'Changing “How many” to 10',
  lanes: [
    {
      label: 'Prop drilling',
      c: RED,
      nodes: [
        { id: 'p1', label: 'Top', lines: ['3 × useState'], c: VIOLET },
        { id: 'p2', label: 'Layout', lines: ['forwards 3 props', '(unused)'], c: AMBER },
        { id: 'p3', label: 'PreviewSection', lines: ['forwards 3 props', '(unused)'], c: AMBER },
        { id: 'p4', label: 'Preview', lines: ['finally uses', 'limit'], c: BLUE },
      ],
    },
    {
      label: 'useReducer + Context',
      c: GREEN,
      nodes: [
        { id: 'c1', label: 'SettingsForm', lines: ['dispatch({ type:', " 'SET_LIMIT', …})"], c: BLUE },
        { id: 'c2', label: 'Reducer', lines: ['{ ...state,', '  limit: 10 }'], c: VIOLET },
        { id: 'c3', label: 'Provider', lines: ['<SettingsContext', '  value={…}>'], c: GREEN },
        { id: 'c4', label: 'Preview', lines: ['useSettings()', 'no props ✓'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['p1'], txt: 'Drilling: the settings live at the top as three separate states.' },
    { on: ['p2', 'p3', 'p4'], p: [{ from: 'p1', label: 'props', c: AMBER }, { from: 'p2', label: 'props', c: AMBER }, { from: 'p3', label: 'props', c: BLUE }], txt: 'Every layer in between must accept and forward them, even though it never reads them.', d: 4.5 },
    { on: ['c1'], txt: 'Context: the form dispatches one action describing what happened.' },
    { on: ['c2'], p: [{ from: 'c1', label: 'action', c: VIOLET }], txt: 'The reducer computes the next state in one place; one field changes.' },
    { on: ['c3', 'c4'], p: [{ from: 'c2', c: GREEN }, { from: 'c3', label: 'context', c: GREEN }], txt: 'The provider gets the new value; every consumer re-renders. The layers in between are untouched.', d: 4.5 },
  ],
};

export function FlowPage() {
  return (
    <>
      <LabInfo
        what="Who owns each piece of state: local state for an input, derived values computed during render, an uncontrolled input read through a ref, and shared settings in useReducer + Context."
        steps={[
          'Without: type 15 in Max minutes and watch “Renders of this card” go up by 2 per key.',
          'Without: type one letter in the controlled Title: the error appears immediately.',
          'With: type 15: three notes (10, 15, 5), total 30, one render per key.',
          'With: type “Ab” in Title and tab out: “Title is too short”. Read title shows what is in the field now.',
          'With: change “How many” to 10: Preview updates with no new props.',
        ]}
        files={[
          ['src/NotesFilter.tsx', 'derived (With) vs synced by an Effect (Without)'],
          ['src/UncontrolledTitle.tsx', 'ref + onBlur vs controlled on every key'],
          ['src/settings/', 'types, reducer, context, provider, useSettings, form, preview'],
          ['src/drilled/DrilledSettings.tsx', 'the same settings, prop-drilled'],
        ]}
        notes={['Overlap: Lab 1 also covers “don’t store derived data” and one owner per state, on the order widget.']}
      />
      <FlowDiagram spec={derivedFlow} />
      <FlowDiagram spec={contextFlow} />
    </>
  );
}
