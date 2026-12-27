import {
  createFromFetch,
  createTemporaryReferenceSet,
  encodeReply,
  setServerCallback,
} from '@vitejs/plugin-rsc/browser';
import { StrictMode, startTransition, useEffect, useState } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { reportHydrationProblem } from '../client/hydrationReport';
import type { RscPayload } from './entry.rsc';

/** The same URL with this suffix answers with the RSC payload instead of HTML. */
function payloadUrl() {
  const url = new URL(window.location.href);
  url.pathname += '_.rsc';
  return url;
}

let setPayload: (payload: RscPayload) => void = () => {};

function BrowserRoot({ initial }: { initial: RscPayload }) {
  const [payload, update] = useState(initial);
  useEffect(() => {
    setPayload = (next) => startTransition(() => update(next));
  }, []);
  return payload.root;
}

// React calls this when a Client Component calls a Server Function.
setServerCallback(async (id, args) => {
  const temporaryReferences = createTemporaryReferenceSet();
  const response = fetch(payloadUrl(), {
    method: 'POST',
    headers: { 'x-rsc-action': id },
    body: await encodeReply(args, { temporaryReferences }),
  });
  const payload = await createFromFetch<RscPayload>(response, { temporaryReferences });
  setPayload(payload); // the server already rendered the page with the new data
  if (!payload.result?.ok) throw new Error(payload.result?.message ?? 'No answer from the server');
  return payload.result.value;
});

async function main() {
  // Demo only: `?hydrateAfter=4000` waits, so you can feel a page that is visible but not interactive.
  const delay = Math.min(Number(new URLSearchParams(window.location.search).get('hydrateAfter') ?? 0) || 0, 10_000);
  const [initial] = await Promise.all([
    createFromFetch<RscPayload>(fetch(payloadUrl())),
    new Promise((resolve) => setTimeout(resolve, delay)),
  ]);

  hydrateRoot(
    document,
    <StrictMode>
      <BrowserRoot initial={initial} />
    </StrictMode>,
    { onRecoverableError: reportHydrationProblem },
  );
}

void main();

if (import.meta.hot) {
  import.meta.hot.on('rsc:update', async () => setPayload(await createFromFetch<RscPayload>(fetch(payloadUrl()))));
}
