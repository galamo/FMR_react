import { useState } from 'react';
import { CommitPanel, createRenderLog, Measured } from '@shared/perf/renderLog';
import { OrdersDashboard } from './OrdersDashboard';

export default function Ex2Demo() {
  const [log] = useState(createRenderLog);
  return (
    <>
      <Measured log={log} id="OrdersDashboard">
        <OrdersDashboard />
      </Measured>
      <CommitPanel log={log} />
    </>
  );
}
