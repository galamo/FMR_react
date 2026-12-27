import { useState } from 'react';
import { Card } from '@shared/ui/Card';
import { CommitPanel, createRenderLog } from '@shared/perf/renderLog';
import { AnalyticsChart, UsersTable } from '../../example/widgets';
import { withProfiler } from './withProfiler';

const log = createRenderLog();
const MeasuredUsers = withProfiler(UsersTable, log.onRender);
const MeasuredChart = withProfiler(AnalyticsChart, log.onRender);

export default function Ex2Demo() {
  const [title, setTitle] = useState('Users');
  return (
    <>
      <Card title="Dashboard">
        <div className="stack">
          <label className="row">
            Title
            <input value={title} onChange={(event) => setTitle(event.target.value)} />
          </label>
          <div className="row">
            <MeasuredUsers title={title} />
            <MeasuredChart title="Chart" />
          </div>
        </div>
      </Card>
      <CommitPanel log={log} />
    </>
  );
}
