import { useState } from 'react';
import { Button } from '@shared/ui/Button';
import { Card } from '@shared/ui/Card';
import { busyWait } from '@shared/ui/perf';
import { RenderBudget, type BudgetReport } from './RenderBudget';

function Chart({ cost, version }: { cost: number; version: number }) {
  busyWait(cost);
  return <p>Chart version {version}</p>;
}

export default function Ex1Demo() {
  const [state, setState] = useState({ cost: 30, version: 1 });
  const [report, setReport] = useState<BudgetReport | null>(null);
  const update = (cost: number) => setState((old) => ({ cost, version: old.version + 1 }));
  return (
    <Card title="Render budget">
      <div className="row">
        <Button onClick={() => update(30)}>Slow update</Button>
        <Button onClick={() => update(1)}>Fast update</Button>
      </div>
      <RenderBudget id="Chart" onOverBudget={setReport}>
        <Chart {...state} />
      </RenderBudget>
      <p role="status">
        {report ? `${report.id} is over budget: slow update number ${report.slowUpdates}, ${Math.round(report.duration)} ms` : 'Within budget'}
      </p>
    </Card>
  );
}
