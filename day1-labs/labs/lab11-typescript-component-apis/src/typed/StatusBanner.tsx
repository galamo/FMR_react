import type { RequestState } from './types';

/** Exhaustive over RequestState: add a 4th variant and the `never` line stops compiling. */
export function StatusBanner({ state }: { state: RequestState }) {
  switch (state.status) {
    case 'idle':
      return <p className="callout callout-info">Waiting</p>;
    case 'loading':
      return <p className="callout callout-info">Loading…</p>;
    case 'error':
      // `message` exists ONLY on the error variant: TypeScript narrowed `state` to Failed here.
      return <p className="callout callout-danger">Failed: {state.message}</p>;
    default: {
      const _exhaustive: never = state;
      return _exhaustive;
    }
  }
}
