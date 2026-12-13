import { useSyncExternalStore } from 'react';
import type { TenantId } from '@shared/contracts/day2';

/**
 * Host-owned state: the page that embeds our widgets owns the signed-in user.
 * Widgets mounted with separate createRoot() calls share NO React parent, so Context cannot
 * reach both. A tiny external store + useSyncExternalStore can.
 */
export interface HostStore<T> {
  get(): T;
  set(next: T): void;
  subscribe(listener: () => void): () => void;
}

export function createHostStore<T>(initial: T): HostStore<T> {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    set(next) {
      if (Object.is(next, state)) return; // nothing changed: don't wake anyone up
      state = next;
      listeners.forEach((listener) => listener());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/**
 * Read a slice of a host store. The selector must return a primitive or an object that is already
 * in the store (never build a new object here), or React sees a "new" snapshot on every check.
 */
export function useHostStore<T, S>(store: HostStore<T>, selector: (state: T) => S): S {
  return useSyncExternalStore(store.subscribe, () => selector(store.get()));
}

// ---- The host contract used by the demo ------------------------------------------------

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

/**
 * Same contract over an iframe boundary: there is no shared memory, so the host sends messages.
 *   host   → iframe: iframe.contentWindow.postMessage({ type: 'user-changed', user }, origin)
 *   iframe → host:   window.parent.postMessage({ type: 'request-user-switch', userId }, origin)
 * Always check `event.origin` before trusting a message.
 */
export type HostMessage =
  | { type: 'user-changed'; user: HostUser }
  | { type: 'request-user-switch'; userId: string };
