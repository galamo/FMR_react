import { useCallback, useEffect, useState } from 'react';
import { getJson, isAbortError } from '@shared/api';

interface Stored<T> {
  key: string;
  data: T | null;
  error: string | null;
}

/**
 * ✅ The contract:  useFetch<T>(url) → { data, loading, error, refetch }
 *
 *  - The Effect owns the request. It depends on `url` and a refetch counter.
 *  - AbortController per run; cleanup aborts. AbortError is ignored (no setState after abort).
 *  - `loading` is true from the start of each request until it succeeds or fails. It is DERIVED:
 *    the stored result belongs to another url/run → we are loading. So the previous payload
 *    is never shown under a new url.
 *  - refetch is stable (useCallback with []): it only bumps the counter.
 */
export function useFetch<T>(url: string, latencyMs?: number) {
  const [counter, setCounter] = useState(0);
  const [stored, setStored] = useState<Stored<T> | null>(null);
  const key = `${url}#${counter}`;

  useEffect(() => {
    const controller = new AbortController();
    getJson(url, { signal: controller.signal, latencyMs }).then(
      (data) => setStored({ key, data: data as T, error: null }),
      (error: unknown) => {
        if (isAbortError(error)) return;
        setStored({ key, data: null, error: error instanceof Error ? error.message : String(error) });
      },
    );
    return () => controller.abort();
  }, [url, key, latencyMs]);

  const refetch = useCallback(() => setCounter((c) => c + 1), []);

  const current = stored?.key === key ? stored : null;
  return { data: current?.data ?? null, loading: current === null, error: current?.error ?? null, refetch };
}

/**
 * ❌ The naive version: no abort, no "which request is this?" check, no loading reset.
 *  - Switch Users → Posts: the old list stays on screen under the new label until Posts arrives.
 *  - If Users is slow, its late answer overwrites Posts.
 */
export function useFetchNaive<T>(url: string, latencyMs?: number) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getJson(url, { latencyMs }).then(
      (result) => setData(result as T),
      (e: unknown) => setError(e instanceof Error ? e.message : String(e)),
    );
  }, [url, latencyMs]);

  return { data, loading: data === null && error === null, error };
}
