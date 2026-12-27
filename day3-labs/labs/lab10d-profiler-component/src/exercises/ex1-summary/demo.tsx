import { Profiler, useState } from 'react';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { createRenderLog, ms, useRenderLog, type RenderLog } from '@shared/perf/renderLog';
import { SlowList } from '../../example/SlowList';
import { summarize } from './summary';

function Summary({ log }: { log: RenderLog }) {
  const summaries = summarize(useRenderLog(log));
  return (
    <Card title="Summary">
      <table>
        <thead>
          <tr>
            <th>id</th>
            <th className="num">Updates</th>
            <th className="num">Slowest</th>
            <th className="num">Skipped</th>
          </tr>
        </thead>
        <tbody>
          {summaries.map((row) => (
            <tr key={row.id}>
              <td>{row.id}</td>
              <td className="num">{row.updates}</td>
              <td className="num">{ms(row.slowest)}</td>
              <td className="num">{row.skippedPercent}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

export default function Ex1Demo() {
  const [log] = useState(createRenderLog);
  const [selected, setSelected] = useState(0);
  return (
    <>
      <Summary log={log} />
      <Button onClick={() => setSelected((selected + 1) % 10)}>Select the next row</Button>
      <div className="grid-2">
        <Card title="With memo">
          <Profiler id="with memo" onRender={log.onRender}>
            <SlowList selected={selected} useMemoRows />
          </Profiler>
        </Card>
        <Card title="Without memo">
          <Profiler id="without memo" onRender={log.onRender}>
            <SlowList selected={selected} useMemoRows={false} />
          </Profiler>
        </Card>
      </div>
    </>
  );
}
