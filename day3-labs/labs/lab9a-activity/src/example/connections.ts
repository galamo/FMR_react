import { useSyncExternalStore } from 'react';

/**
 * A stand-in for WebSocket connections. It lives outside React, so the page can show
 * how many are open right now, whatever the components do.
 */
interface Snapshot {
  open: number;
  log: readonly string[];
}

let snapshot: Snapshot = { open: 0, log: [] };
const listeners = new Set<() => void>();

function update(change: number, line: string) {
  snapshot = { open: snapshot.open + change, log: [line, ...snapshot.log].slice(0, 6) };
  listeners.forEach((listener) => listener());
}

/** Opens a connection that delivers one message per second. Returns the function that closes it. */
export function openConnection(name: string, onMessage: () => void): () => void {
  update(+1, `${name}: connected`);
  const timer = setInterval(onMessage, 1000);
  return () => {
    clearInterval(timer);
    update(-1, `${name}: disconnected`);
  };
}

export function getOpenConnections(): number {
  return snapshot.open;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useConnections(): Snapshot {
  return useSyncExternalStore(subscribe, () => snapshot);
}
