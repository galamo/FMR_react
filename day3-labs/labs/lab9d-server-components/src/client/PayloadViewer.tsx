'use client';

import { useState } from 'react';
import { Button } from '@shared/ui/Button';

/** A development payload is full of debug rows and page layout. Keep the rows about the orders. */
function onlyOrders(payload: string) {
  return payload
    .split('\n')
    .filter((line) => /^[0-9a-f]+:(I\[|\[)/.test(line) && /"OrderFilter"|ORD-2041/.test(line) && !line.includes('$$cache'))
    .map((line) => (line.length > 900 ? `${line.slice(0, 900)}…` : line))
    .join('\n\n');
}

export function PayloadViewer() {
  const [payload, setPayload] = useState<string | null>(null);

  async function show() {
    const response = await fetch(`${window.location.pathname}_.rsc`);
    setPayload(onlyOrders(await response.text()));
  }

  return (
    <div className="stack">
      <div>
        <Button onClick={show}>Show the RSC payload</Button>
      </div>
      {payload && <pre className="code" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{payload}</pre>}
    </div>
  );
}
