import { useState } from 'react';
import { CommitPanel, createRenderLog } from '@shared/perf/renderLog';
import { Checkout } from './Checkout';

export default function Ex2Demo() {
  const [log] = useState(createRenderLog);
  return (
    <>
      <Checkout onRender={log.onRender} />
      <CommitPanel log={log} />
    </>
  );
}
