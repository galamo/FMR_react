import { Profiler, useLayoutEffect, useRef, useState } from 'react';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { Intro } from '@shared/ui/LabInfo';
import { createRenderLog, useRenderLog, type RenderEntry, type RenderLog } from '@shared/perf/renderLog';
import { SlowList } from './SlowList';

/** Measures its own height after React updated the page, and renders again with it. */
function MeasuredNote({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [height, setHeight] = useState(0);
  useLayoutEffect(() => {
    // setState in a layout Effect: a second render before the browser paints. The phase is "nested-update".
    setHeight(ref.current?.offsetHeight ?? 0);
  }, [text]);
  return (
    <p ref={ref} style={{ fontSize: text.length > 10 ? 28 : 16 }}>
      {text} ({height}px high)
    </p>
  );
}

function describeEntry(entry: RenderEntry): [field: string, value: string, meaning: string][] {
  const skipped = entry.baseDuration > 0 ? Math.max(0, Math.round((1 - entry.actualDuration / entry.baseDuration) * 100)) : 0;
  return [
    ['id', entry.id, 'Which <Profiler> is speaking.'],
    ['phase', entry.phase, 'mount: first time. update: rendered again. nested-update: an update caused by a layout Effect.'],
    ['actualDuration', `${entry.actualDuration.toFixed(1)} ms`, 'Time really spent rendering this part, in this commit.'],
    ['baseDuration', `${entry.baseDuration.toFixed(1)} ms`, 'Estimate: the time if every component inside had to render.'],
    ['startTime', `${entry.startTime.toFixed(0)} ms`, 'When React started this render (since the page opened).'],
    ['commitTime', `${entry.commitTime.toFixed(0)} ms`, 'When React applied it. The same for all Profilers of one commit.'],
    ['1 - actual / base', `${skipped}%`, 'Our own calculation: about how much render work was skipped.'],
  ];
}

function LatestEntry({ log }: { log: RenderLog }) {
  const entries = useRenderLog(log);
  const last = entries.at(-1);
  return (
    <Card title={`onRender: call number ${entries.length}`}>
      <table>
        <tbody>
          {last &&
            describeEntry(last).map(([field, value, meaning]) => (
              <tr key={field}>
                <th scope="row">
                  <code>{field}</code>
                </th>
                <td className="count">{value}</td>
                <td>{meaning}</td>
              </tr>
            ))}
        </tbody>
      </table>
    </Card>
  );
}

function ListDemo({ log }: { log: RenderLog }) {
  const [shown, setShown] = useState(true);
  const [selected, setSelected] = useState(0);
  return (
    <Card title="OrdersList">
      <div className="row">
        <Button onClick={() => setShown(!shown)}>{shown ? 'Remove the list' : 'Add the list (mount)'}</Button>
        <Button onClick={() => setSelected((selected + 1) % 10)}>Select the next row (update)</Button>
      </div>
      {shown && (
        <Profiler id="OrdersList" onRender={log.onRender}>
          <SlowList selected={selected} useMemoRows />
        </Profiler>
      )}
    </Card>
  );
}

function NoteDemo({ log }: { log: RenderLog }) {
  const [text, setText] = useState('Short');
  return (
    <Card title="Note">
      <Button onClick={() => setText(text === 'Short' ? 'A longer note' : 'Short')}>Change the note (nested-update)</Button>
      <Profiler id="Note" onRender={log.onRender}>
        <MeasuredNote text={text} />
      </Profiler>
    </Card>
  );
}

export function FieldsPage() {
  const [log] = useState(createRenderLog);
  return (
    <>
      <Intro kind="info" title="Every field, live">
        Press each button and read the table. Try to guess the <code>phase</code> before you press.
      </Intro>
      <div className="grid-2">
        <ListDemo log={log} />
        <NoteDemo log={log} />
      </div>
      <LatestEntry log={log} />
    </>
  );
}
