import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const RED = '#ff6b6b';
const GREEN = '#3ddc97';
const BLUE = '#5cc8ff';
const AMBER = '#ffb547';
const VIOLET = '#b18cff';

/** Flow 1: submitting the customer form. */
export const actionFlow: FlowSpec = {
  title: 'Click “Save customer”',
  lanes: [
    {
      label: 'onSubmit + useState',
      c: RED,
      nodes: [
        { id: 'a1', label: 'handleSubmit', lines: ['preventDefault', 'setIsSaving(true)'], c: BLUE },
        { id: 'a2', label: 'await save', lines: ['button enabled?', 'double submit ✗'], c: RED },
        { id: 'a3', label: 'catch', lines: ['setError', 'reset fields? ✗'], c: RED },
        { id: 'a4', label: 'finally', lines: ['setIsSaving(false)', 'forgotten? ✗'], c: AMBER },
      ],
    },
    {
      label: '<form action> + useActionState',
      c: GREEN,
      nodes: [
        { id: 'b1', label: 'Action starts', lines: ['FormData in', 'a transition'], c: VIOLET },
        { id: 'b2', label: 'useFormStatus', lines: ['pending: true', 'button disabled ✓'], c: GREEN },
        { id: 'b3', label: 'saveCustomer', lines: ['validate → 422?', 'PATCH /customers'], c: AMBER },
        { id: 'b4', label: 'Next state', lines: ['invalid | error | saved', 'values kept ✓'], c: GREEN },
      ],
    },
  ],
  steps: [
    { on: ['a1', 'b1'], txt: 'The user clicks Save. Left: you wire everything by hand. Right: React runs the form Action.' },
    { on: ['a2'], p: [{ from: 'a1', c: RED }], txt: 'By hand, pending is a boolean you must remember to read. Forget to disable the button and a double-click saves twice.', d: 4.5 },
    { on: ['b2'], p: [{ from: 'b1', c: GREEN }], txt: 'With an Action, React tracks pending for you. SubmitButton reads it with useFormStatus because it is a child of the form.', d: 4.5 },
    { on: ['b3'], p: [{ from: 'b2', label: 'FormData', c: AMBER }], txt: 'saveCustomer validates, then PATCHes. A 422 from the server comes back as fieldErrors, like client validation.', d: 4.5 },
    { on: ['a3', 'a4'], p: [{ from: 'a2', c: RED }], txt: 'By hand: every branch must reset the right flags. Resetting the fields on error throws away what the user typed.', d: 4.5 },
    {
      on: ['b4'],
      p: [{ from: 'b3', label: 'return', c: GREEN }],
      txt: 'The Action RETURNS the next state. Errors are linked to their inputs (aria-describedby), a failure shows in role="alert", and the submitted values come back as defaultValue.',
      d: 5.5,
    },
  ],
};

/** Flow 2: adding a note with useOptimistic. */
export const optimisticFlow: FlowSpec = {
  title: 'Add a note (900 ms on the server)',
  lanes: [
    {
      label: 'Success',
      c: GREEN,
      nodes: [
        { id: 's1', label: 'addOptimistic', lines: ['note shown now', '“Sending…”'], c: VIOLET },
        { id: 's2', label: 'POST /notes', lines: ['201 + real note'], c: AMBER },
        { id: 's3', label: 'setNotes(real)', lines: ['Action ends', 'one copy ✓'], c: GREEN },
      ],
    },
    {
      label: 'Failure',
      c: RED,
      nodes: [
        { id: 'f1', label: 'addOptimistic', lines: ['note shown now', '“Sending…”'], c: VIOLET },
        { id: 'f2', label: 'POST /notes', lines: ['500'], c: RED },
        { id: 'f3', label: 'Action ends', lines: ['optimistic gone', 'alert + text back ✓'], c: BLUE },
      ],
    },
  ],
  steps: [
    { on: ['s1', 'f1'], txt: 'Inside the Action, addOptimistic shows the note immediately, marked “Sending…”. The saved list (useState) has not changed.', d: 4.5 },
    { on: ['s2', 'f2'], p: [{ from: 's1', c: AMBER }, { from: 'f1', c: RED }], txt: 'The request runs. The optimistic list exists only while the Action is pending.' },
    { on: ['s3'], p: [{ from: 's2', c: GREEN }], txt: 'Success: we add the real note to the saved list. The Action ends, React drops the optimistic view: exactly one copy.', d: 4.5 },
    { on: ['f3'], p: [{ from: 'f2', c: BLUE }], txt: 'Failure: nothing to undo. The Action ends, the optimistic note disappears, the error shows and the text goes back in the box.', d: 4.5 },
  ],
};

export function FlowPage() {
  return (
    <div className="stack" style={{ gap: '1rem' }}>
      <LabInfo
        what={
          <>
            A form <strong>Action</strong> is a function that receives <code>FormData</code> and returns the next state. React runs it in a transition and
            tracks pending for you (<code>useActionState</code>, <code>useFormStatus</code>). <code>useOptimistic</code> shows a temporary result while it runs.
          </>
        }
        steps={[
          <>Clear the name, type “x” as email, Save: both errors appear next to their fields.</>,
          <>Tick “Make the next save fail”, change the name, Save: an alert, and your text is still there.</>,
          <>Save a valid change: the right card suspends and reloads with the saved data.</>,
          <>Add a note: it appears at once with “Sending…”. Fail one: it disappears and the text comes back.</>,
          <>Open “Three ways to write”: the same tier change with useState, an Action, and a mutation.</>,
        ]}
        files={[
          ['src/example/saveCustomer.ts', 'the Action: validate, PATCH, typed result'],
          ['src/example/CustomerEditor.tsx', '<form action> + useActionState, accessible errors'],
          ['src/example/SubmitButton.tsx', 'useFormStatus (must be inside the form)'],
          ['src/example/OrderNotes.tsx', 'useOptimistic'],
          ['src/example/customerResource.ts', 'cached promises for use() + Suspense'],
        ]}
      />
      <FlowDiagram spec={actionFlow} />
      <FlowDiagram spec={optimisticFlow} />
    </div>
  );
}
