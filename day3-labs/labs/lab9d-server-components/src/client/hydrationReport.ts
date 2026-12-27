import { useSyncExternalStore } from 'react';

let problem: string | null = null;
const listeners = new Set<() => void>();

/** Given to hydrateRoot: React calls it when the browser result does not match the server HTML. */
export function reportHydrationProblem(error: unknown) {
  problem = error instanceof Error ? (error.message.split(/(?<=match the client\.)|\n/)[0] ?? null) : String(error);
  listeners.forEach((listener) => listener());
}

export function useHydrationProblem(): string | null {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => problem,
    () => null,
  );
}
