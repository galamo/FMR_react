import { useState } from 'react';
import { Card } from '@shared/ui/Card';
import { Intro } from '@shared/ui/LabInfo';
import { busyWait } from '@shared/ui/perf';
import { CommitPanel, createRenderLog, Measured, type RenderLog } from '@shared/perf/renderLog';

function OrdersTable() {
  busyWait(60);
  return <p>40 orders</p>;
}

function NoteField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <label className="row">
      Note
      <input value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

/** The state is above the table, so the table renders with it. */
function StateAtTheTop({ log }: { log: RenderLog }) {
  const [note, setNote] = useState('');
  return (
    <Card title="Order">
      <NoteField value={note} onChange={setNote} />
      <Measured log={log} id="OrdersTable"><OrdersTable /></Measured>
    </Card>
  );
}

function Note() {
  const [note, setNote] = useState('');
  return <NoteField value={note} onChange={setNote} />;
}

/** The state lives in the component that uses it. No memo is needed. */
function StateInside({ log }: { log: RenderLog }) {
  return (
    <Card title="Order">
      <Note />
      <Measured log={log} id="OrdersTable"><OrdersTable /></Measured>
    </Card>
  );
}

export function ExcessRendersPage() {
  const [log] = useState(createRenderLog);
  return (
    <>
      <Intro kind="without" title="The table renders on every letter">
        Type a note. The table does not use it, but the state is in their common parent.
      </Intro>
      <StateAtTheTop log={log} />
      <CommitPanel log={log} />
    </>
  );
}

export function LocalStatePage() {
  const [log] = useState(createRenderLog);
  return (
    <>
      <Intro kind="with" title="The state moved down">
        Type a note. There is no new commit in the panel: the table did not render.
      </Intro>
      <StateInside log={log} />
      <CommitPanel log={log} />
    </>
  );
}
