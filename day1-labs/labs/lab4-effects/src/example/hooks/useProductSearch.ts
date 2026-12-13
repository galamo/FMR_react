import { useEffect, useState } from 'react';
import { api, isAbortError } from '@shared/api';
import type { AsyncState, Product } from '@shared/types';

interface Options {
  /** Demo switch: turn cancellation off to SEE the race condition. */
  cancelStale?: boolean;
}

interface StoredResult {
  requestKey: string;
  state: AsyncState<Product[]>;
}

/**
 * Search products for `query`. Only the latest request may update the UI.
 *
 *  - The Effect synchronizes "the results on screen" with "the server's answer for this query".
 *  - Cleanup aborts the previous request when the query changes or the component unmounts,
 *    so a slow old response can never overwrite a newer one.
 *  - `loading` is derived: if the stored result belongs to another request, we're loading.
 *    No setState({status:'loading'}) inside the Effect, so no extra render.
 */
export function useProductSearch(query: string, { cancelStale = true }: Options = {}) {
  const [result, setResult] = useState<StoredResult | null>(null);
  const [attempt, setAttempt] = useState(0);
  const trimmed = query.trim();
  const requestKey = `${trimmed}#${attempt}`;

  useEffect(() => {
    if (!trimmed) return;
    const controller = new AbortController();

    api.searchProducts(trimmed, cancelStale ? controller.signal : undefined).then(
      (data) => setResult({ requestKey, state: { status: 'success', data } }),
      (error: unknown) => {
        if (isAbortError(error)) return; // we cancelled it ourselves: not an error
        setResult({ requestKey, state: { status: 'error', error: error instanceof Error ? error : new Error(String(error)) } });
      },
    );

    return () => {
      if (cancelStale) controller.abort();
    };
  }, [trimmed, requestKey, cancelStale]);

  let state: AsyncState<Product[]>;
  if (!trimmed) state = { status: 'idle' };
  else if (cancelStale && result?.requestKey !== requestKey) state = { status: 'loading' };
  else state = result?.state ?? { status: 'loading' };

  return { state, retry: () => setAttempt((n) => n + 1), shownFor: result?.requestKey.split('#')[0] };
}
