import { FlowDiagram, type FlowSpec } from '@shared/ui/FlowDiagram';
import { LabInfo } from '@shared/ui/LabInfo';

const RED = '#ff6b6b';
const GREEN = '#3ddc97';
const BLUE = '#5cc8ff';
const AMBER = '#ffb547';
const VIOLET = '#b18cff';

const actionFlow: FlowSpec = {
  title: 'Submitting “Notes” with useActionState',
  lanes: [
    {
      label: 'useActionState + SubmitButton (child)',
      c: GREEN,
      nodes: [
        { id: 'a1', label: 'Submit', lines: ['<form action=', '  {formAction}>'], c: BLUE },
        { id: 'a2', label: 'Transition', lines: ['pending = true', 'SubmitButton:', '“Saving…”'], c: AMBER },
        { id: 'a3', label: 'saveTitle', lines: ['zod check', 'POST /api/title', '600 ms'], c: VIOLET },
        { id: 'a4', label: 'New state', lines: ["{ ok: true,", "  title: 'Notes' }"], c: GREEN },
      ],
    },
    {
      label: 'useFormStatus in the form’s own component',
      c: RED,
      nodes: [
        { id: 'b1', label: 'Submit', lines: ['same form'], c: BLUE },
        { id: 'b2', label: 'useFormStatus', lines: ['looks for a', 'PARENT form', 'pending = false'], c: RED },
        { id: 'b3', label: 'Button', lines: ['never disabled', 'double submit ✗'], c: RED },
      ],
    },
  ],
  steps: [
    { on: ['a1', 'b1'], txt: 'The user submits. The form’s action receives the FormData: no onSubmit, no preventDefault, no useState for the field.' },
    { on: ['a2'], p: [{ from: 'a1', label: 'action', c: AMBER }], txt: 'React runs the action in a transition. useFormStatus in a CHILD of the form sees pending = true.' },
    { on: ['a3'], p: [{ from: 'a2', c: VIOLET }], txt: 'The action validates with Zod (instant error for “A”), then calls the API.' },
    { on: ['a4'], p: [{ from: 'a3', label: 'return', c: GREEN }], txt: 'Whatever the action returns becomes the next state: “Saved: Notes”, or the error with role="alert".' },
    { on: ['b2', 'b3'], p: [{ from: 'b1', c: RED }, { from: 'b2', c: RED }], txt: 'Called in the component that RENDERS the form, useFormStatus sees no parent form: pending stays false.', d: 4.5 },
  ],
};

const optimisticFlow: FlowSpec = {
  title: 'Adding a like: optimistic vs waiting',
  lanes: [
    {
      label: 'Wait for the server',
      c: RED,
      nodes: [
        { id: 'w1', label: 'Add “Gamma”', lines: ['setSending(true)'], c: BLUE },
        { id: 'w2', label: '800 ms', lines: ['nothing in', 'the list'], c: RED },
        { id: 'w3', label: 'Answer', lines: ['row appears'], c: AMBER },
      ],
    },
    {
      label: 'useOptimistic',
      c: GREEN,
      nodes: [
        { id: 'o1', label: 'Add “Gamma”', lines: ['addOptimistic', '(text)'], c: BLUE },
        { id: 'o2', label: 'Instantly', lines: ['italic “Gamma”', 'pending: true'], c: GREEN },
        { id: 'o3', label: 'Server OK', lines: ['setLikes([…])', 'normal row'], c: GREEN },
        { id: 'o4', label: '“nope” fails', lines: ['action ends', 'row vanishes', '“Could not add”'], c: AMBER },
      ],
    },
  ],
  steps: [
    { on: ['w1', 'o1'], txt: 'The user adds “Gamma”.' },
    { on: ['w2', 'w3'], p: [{ from: 'w1', c: RED }, { from: 'w2', label: 'answer', c: AMBER }], txt: 'Waiting: the list does not change for 800 ms. The UI feels slow.', d: 4 },
    { on: ['o2'], p: [{ from: 'o1', label: 'now', c: GREEN }], txt: 'Optimistic: the row is shown immediately, in italics, while the action runs.' },
    { on: ['o3'], p: [{ from: 'o2', label: '800 ms', c: GREEN }], txt: 'On success the real state gets the saved row; the optimistic copy is dropped when the action ends.' },
    { on: ['o4'], p: [{ from: 'o3', label: '“nope”', c: AMBER }], txt: 'On failure the real state never changes, so the optimistic row simply disappears. Show an alert.', d: 4.5 },
  ],
};

export function FlowPage() {
  return (
    <>
      <LabInfo
        what="React 19 forms: an action with useActionState, pending state with useFormStatus in a child button, optimistic rows with useOptimistic, and reading a promise with use() inside Suspense."
        steps={[
          'Without: save “Notes”: the button never says “Saving…” (useFormStatus is in the wrong component). Save “A”: it is accepted.',
          'Without: add “Gamma”: it appears after 800 ms. Add “nope”: nothing happens, no message.',
          'Without: uncheck/check Show user: Loading user… again, and a new request.',
          'With: “A” → Zod error, “Notes” → Saving… then Saved, “fail” → Save failed. “Gamma” italic then normal, “nope” → Could not add.',
          'With: uncheck/check Show user: Ada is back immediately (same promise).',
        ]}
        files={[
          ['src/with/EditTitleForm.tsx', 'useActionState + Zod'],
          ['src/with/SubmitButton.tsx', 'useFormStatus in a child'],
          ['src/with/OptimisticLikes.tsx', 'useOptimistic'],
          ['src/with/UserName.tsx', 'use(userPromise) + Suspense'],
          ['src/without/ManualForms.tsx', 'the three “without” versions'],
          ['src/api.ts', 'POST /api/title, POST /api/likes, GET /api/user'],
        ]}
        notes={[
          'Overlap: Lab 6 (use() + Suspense) already shows use(promise) with a cached promise and parallel requests.',
          'Plan change: the save, like and user calls go to the lab API instead of local timers, so you can watch them in the Network tab.',
        ]}
      />
      <FlowDiagram spec={actionFlow} />
      <FlowDiagram spec={optimisticFlow} />
    </>
  );
}
