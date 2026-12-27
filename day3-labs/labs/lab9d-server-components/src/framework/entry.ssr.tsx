import { createFromReadableStream, getClientEntryUrl } from '@vitejs/plugin-rsc/ssr';
import { use } from 'react';
import { renderToReadableStream } from 'react-dom/server.edge';
import type { RscPayload } from './entry.rsc';

export function renderHtml(payloadStream: ReadableStream<Uint8Array>): Promise<ReadableStream<Uint8Array>> {
  let payload: Promise<RscPayload> | undefined;

  function Page() {
    payload ??= createFromReadableStream<RscPayload>(payloadStream);
    return use(payload).root;
  }

  return renderToReadableStream(<Page />, {
    bootstrapScriptContent: `import(${JSON.stringify(getClientEntryUrl())})`,
  });
}
