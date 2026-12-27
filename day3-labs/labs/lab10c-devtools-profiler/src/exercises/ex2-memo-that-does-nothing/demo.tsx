import { useState } from 'react';
import { CommitPanel, createRenderLog } from '@shared/perf/renderLog';
import { OrdersPage } from './OrdersPage';

export default function Ex2Demo() {
  const [log] = useState(createRenderLog);
  return (
    <>
      <OrdersPage onRender={log.onRender} />
      <CommitPanel log={log} />
    </>
  );
}
