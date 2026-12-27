/// <reference types="@vitejs/plugin-rsc/types" />
import { createTemporaryReferenceSet, decodeReply, loadServerAction, renderToReadableStream } from '@vitejs/plugin-rsc/rsc/server';
import type { ReactNode } from 'react';
import { App } from '../App';

const ACTION_HEADER = 'x-rsc-action';
const PAYLOAD_SUFFIX = '_.rsc';

export interface RscPayload {
  root: ReactNode;
  /** What the Server Function returned or threw, when this request called one. */
  result?: { ok: true; value: unknown } | { ok: false; message: string };
}

async function handler(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const wantsPayload = url.pathname.endsWith(PAYLOAD_SUFFIX);
  if (wantsPayload) url.pathname = url.pathname.slice(0, -PAYLOAD_SUFFIX.length);

  // 1. Is this a call to a Server Function? Run it first, so the new UI includes its changes.
  const actionId = request.headers.get(ACTION_HEADER);
  const temporaryReferences = createTemporaryReferenceSet();
  let result: RscPayload['result'];
  if (request.method === 'POST' && actionId) {
    // Only our own pages may call Server Functions.
    if (new URL(request.headers.get('origin') ?? 'null:').host !== request.headers.get('host')) {
      return new Response('Cross-origin call refused', { status: 403 });
    }
    const isForm = request.headers.get('content-type')?.startsWith('multipart/form-data');
    const args = await decodeReply(isForm ? await request.formData() : await request.text(), { temporaryReferences });
    const action = await loadServerAction(actionId);
    try {
      result = { ok: true, value: await action(...args) };
    } catch {
      result = { ok: false, message: 'The Server Function failed' }; // never send server details to the browser
    }
  }

  // 2. Run the Server Components.
  const payload = renderToReadableStream<RscPayload>({ root: <App url={url} />, result }, { temporaryReferences });
  if (wantsPayload) {
    return new Response(payload, { headers: { 'content-type': 'text/x-component;charset=utf-8' } });
  }

  // 3. First page load: turn the result into HTML.
  const ssr = await import.meta.viteRsc.loadModule<typeof import('./entry.ssr')>('ssr', 'index');
  return new Response(await ssr.renderHtml(payload), { headers: { 'content-type': 'text/html;charset=utf-8' } });
}

export default { fetch: handler };

if (import.meta.hot) import.meta.hot.accept();
