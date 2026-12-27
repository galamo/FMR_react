import { Profiler, useState } from 'react';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { Intro } from '@shared/ui/LabInfo';
import { createRenderLog, ms, useRenderLog, type RenderLog } from '@shared/perf/renderLog';
import { SlowList } from './SlowList';

/** Outside of the Profiler. A log that renders inside the part it measures would never stop. */
function LogTable({ log }: { log: RenderLog }) {
  const entries = useRenderLog(log);
  return (
    <Card title="onRender">
      <table>
        <thead>
          <tr>
            <th><code>phase</code></th>
            <th className="num"><code>actualDuration</code></th>
            <th className="num"><code>baseDuration</code></th>
            <th className="num">Skipped</th>
          </tr>
        </thead>
        <tbody>
          {entries.slice(-6).map((entry) => (
            <tr key={entry.commitTime}>
              <td>{entry.phase}</td>
              <td className="num">{ms(entry.actualDuration)}</td>
              <td className="num">{ms(entry.baseDuration)}</td>
              <td className="num">{Math.max(0, Math.round((1 - entry.actualDuration / entry.baseDuration) * 100))}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function ActualAndBase({ useMemoRows }: { useMemoRows: boolean }) {
  const [log] = useState(createRenderLog);
  const [selected, setSelected] = useState(0);
  return (
    <div className="grid-2">
      <Card title="Orders" actions={<Button onClick={() => setSelected((selected + 1) % 10)}>Select the next row</Button>}>
        <Profiler id="OrdersList" onRender={log.onRender}>
          <SlowList selected={selected} useMemoRows={useMemoRows} />
        </Profiler>
      </Card>
      <LogTable log={log} />
    </div>
  );
}

export function WithoutMemoPage() {
  return (
    <>
      <Intro kind="without" title="actualDuration stays close to baseDuration">
        One row changes, ten rows render. Nothing was skipped.
      </Intro>
      <ActualAndBase useMemoRows={false} />
    </>
  );
}

export function WithMemoPage() {
  return (
    <>
      <Intro kind="with" title="actualDuration drops, baseDuration stays">
        Two rows change: the old selected row and the new one. The other eight are skipped.
      </Intro>
      <ActualAndBase useMemoRows />
    </>
  );
}
