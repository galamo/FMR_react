/**
 * A `fetch` that answers /api/* requests from the SAME route table as the Express server,
 * without opening a port. Used by the Vitest setup (test/setup.ts) so tests:
 *   - don't need `npm run api` running,
 *   - can control time with vi.useFakeTimers() (the delay is a plain setTimeout here),
 *   - still go through the real client code: fetch → Response → response.json().
 */
import { errorBody, HttpError, matchPath, resolveDelay, shouldFail } from './http';
import { routes } from './routes';

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

function abortError(): DOMException {
  return new DOMException('The operation was aborted.', 'AbortError');
}

/** Requests still waiting for their delay. Tests drop them between tests, so a late write can't leak. */
/** In-flight requests: their timer and a way to end them. */
const pending = new Map<ReturnType<typeof setTimeout>, () => void>();

/**
 * End every in-flight request with an AbortError. Called after each test, so a request from one
 * test can't write into the next test's data, and an async Action waiting on it really ends
 * (React keeps optimistic state until ALL running Actions settle).
 */
export function cancelPendingRequests(): void {
  pending.forEach((cancel, timer) => {
    clearTimeout(timer);
    cancel();
  });
  pending.clear();
}

export const inProcessFetch: typeof fetch = async (input, init) => {
  const request = new Request(new URL(input instanceof Request ? input.url : String(input), 'http://localhost'), init);
  const url = new URL(request.url);
  const signal = init?.signal ?? undefined;
  const header = (name: string) => request.headers.get(name);
  const rawBody = request.method === 'POST' || request.method === 'PATCH' ? await request.text() : '';
  let body: unknown;
  try {
    body = rawBody ? (JSON.parse(rawBody) as unknown) : undefined;
  } catch {
    body = undefined;
  }

  let route = null as (typeof routes)[number] | null;
  let params: Record<string, string> = {};
  for (const candidate of routes) {
    const found = candidate.method === request.method ? matchPath(candidate.path, url.pathname) : null;
    if (found) {
      route = candidate;
      params = found;
      break;
    }
  }

  return new Promise<Response>((resolve, reject) => {
    if (signal?.aborted) {
      reject(abortError());
      return;
    }
    if (!route) {
      resolve(json({ error: `404 Not Found: ${url.pathname}` }, 404));
      return;
    }
    const matched = route;
    const delayMs = resolveDelay(matched, header, url.searchParams);

    const onAbort = () => {
      clearTimeout(timer);
      pending.delete(timer);
      reject(abortError());
    };
    const timer = setTimeout(() => {
      pending.delete(timer);
      signal?.removeEventListener('abort', onAbort);
      if (shouldFail(header)) {
        resolve(json({ error: `${request.method} ${url.pathname} failed (simulated server error)` }, 500));
        return;
      }
      Promise.resolve()
        .then(() => matched.handle({ params, query: url.searchParams, body, delayMs }))
        .then(
          (result) => resolve(json(result, matched.status ?? 200)),
          (error: unknown) =>
            resolve(json(errorBody(error), error instanceof HttpError ? error.status : 500)),
        );
    }, delayMs);
    pending.set(timer, () => {
      signal?.removeEventListener('abort', onAbort);
      reject(abortError());
    });
    signal?.addEventListener('abort', onAbort, { once: true });
  });
};
