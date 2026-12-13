/**
 * Exercise 2: shared identity across two React roots (stretch-safe).
 *
 * TODO 1: make createHostStore a real store: `set` must notify subscribers (skip if the value is
 *         the same, Object.is), and `subscribe` must return an unsubscribe function.
 * TODO 2: make useHostStore subscribe with useSyncExternalStore, so a change re-renders the reader.
 */
import type { TenantId } from '@shared/contracts/day2';

export interface HostStore<T> {
  get(): T;
  set(next: T): void;
  subscribe(listener: () => void): () => void;
}

export function createHostStore<T>(initial: T): HostStore<T> {
  let state = initial;
  return {
    get: () => state,
    set(next) {
      state = next; // TODO: notify listeners
    },
    subscribe(_listener) {
      return () => {}; // TODO
    },
  };
}

export function useHostStore<T, S>(store: HostStore<T>, selector: (state: T) => S): S {
  return selector(store.get()); // TODO: subscribe, so the component re-renders on change
}

export interface HostUser {
  id: string;
  name: string;
  tenantId: TenantId;
}

export interface HostSession {
  user: HostUser;
}

export const HOST_USERS: readonly HostUser[] = [
  { id: 'u-ada', name: 'Ada Lovelace', tenantId: 'acme' },
  { id: 'u-grace', name: 'Grace Hopper', tenantId: 'acme' },
  { id: 'u-hank', name: 'Hank Scorpio', tenantId: 'globex' },
];
