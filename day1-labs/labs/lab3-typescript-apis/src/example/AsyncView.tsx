import type { ReactNode } from 'react';
import type { AsyncState } from '@shared/types';
import { assertNever } from './assertNever';

interface AsyncViewProps<T> {
  state: AsyncState<T>;
  /** Render prop: only called with data, so `data` is never undefined here. */
  children: (data: T) => ReactNode;
  loading?: ReactNode;
  idle?: ReactNode;
  renderError?: (error: Error) => ReactNode;
  isEmpty?: (data: T) => boolean;
  empty?: ReactNode;
}

/**
 * Renders the right UI for each async status. The `switch` is exhaustive:
 * add a new status to AsyncState and this file stops compiling until it is handled.
 */
export function AsyncView<T>({
  state,
  children,
  loading = <p aria-busy="true">Loading…</p>,
  idle = null,
  renderError = (error) => (
    <p role="alert" className="callout callout-danger">
      {error.message}
    </p>
  ),
  isEmpty,
  empty = <p className="muted">Nothing here yet.</p>,
}: AsyncViewProps<T>) {
  switch (state.status) {
    case 'idle':
      return idle;
    case 'loading':
      return loading;
    case 'error':
      return renderError(state.error); // `error` exists only on this branch
    case 'success':
      return isEmpty?.(state.data) ? empty : children(state.data);
    default:
      return assertNever(state);
  }
}
