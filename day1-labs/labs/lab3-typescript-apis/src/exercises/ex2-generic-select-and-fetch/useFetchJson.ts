/**
 * Exercise 2, part B: a validated fetch Hook.
 *
 * Contract:  useFetchJson<T>(url, guard) → AsyncState<T>
 *   - `guard: (x: unknown) => x is T` is REQUIRED, and it is the only way to get a T.
 *   - JSON that fails the guard → { status: 'error' }, never { status: 'success' }.
 *   - Changing `url` shows loading and ignores responses for the old url.
 *
 * Today it ignores the guard and lies to the compiler with `as T`.
 * Rule: no `any`, no `as`.
 */
import { useEffect, useState } from 'react';
import { api } from '@shared/api';
import type { AsyncState } from '@shared/types';

export function useFetchJson<T>(url: string, guard: (value: unknown) => value is T): AsyncState<T> {
  const [state, setState] = useState<AsyncState<T>>({ status: 'loading' });

  useEffect(() => {
    api
      .getJson(url)
      .then((json) => setState({ status: 'success', data: json as T }))
      .catch((error) => setState({ status: 'error', error }));
  }, [url, guard]);

  return state;
}
