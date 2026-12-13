import { api } from '@shared/api';
import type { OrderNote } from '@shared/contracts/day2';
import type { Customer } from '@shared/types';

/**
 * use(promise) needs the SAME promise on every render, so promises are created outside render
 * and cached by key. A new `version` starts a new request (e.g. after a save).
 *
 * What this is NOT: a query cache. There is no background refetch, no invalidation shared with
 * other widgets, no garbage collection, no retry. That is what TanStack Query adds (Lab 6).
 */
const cache = new Map<string, Promise<Customer>>();

let visitCounter = 0;
/** A new id per page visit (use it in the version), so cached promises never outlive the data they read. */
export const newVisitId = () => ++visitCounter;

export function getCustomerPromise(id: string, version: number | string): Promise<Customer> {
  const key = `${id}:${version}`;
  let promise = cache.get(key);
  if (!promise) {
    promise = api.getCustomer(id);
    cache.set(key, promise);
    promise.catch(() => cache.delete(key)); // a failed request may be retried by the next render
  }
  return promise;
}

const notesCache = new Map<string, Promise<OrderNote[]>>();

/** Same idea for the notes of one order (loaded once per page visit). */
export function getOrderNotesPromise(orderId: string, version: number) {
  const key = `${orderId}:${version}`;
  let promise = notesCache.get(key);
  if (!promise) {
    promise = api.listOrderNotes(orderId);
    notesCache.set(key, promise);
    promise.catch(() => notesCache.delete(key));
  }
  return promise;
}
