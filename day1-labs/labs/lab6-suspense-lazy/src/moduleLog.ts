/**
 * A tiny external store that records WHEN things happen: a chunk is requested, a module
 * is evaluated. Both sub-routing pages show it, so you can see eager vs lazy loading.
 */
export interface LogEntry {
  id: number;
  at: number; // ms since page load
  kind: 'boot' | 'request' | 'eval';
  text: string;
}

let entries: readonly LogEntry[] = [{ id: 0, at: 0, kind: 'boot', text: 'page load started' }];
let nextId = 1;
const listeners = new Set<() => void>();

export const moduleLog = {
  add(kind: LogEntry['kind'], text: string) {
    entries = [...entries, { id: nextId++, at: Math.round(performance.now()), kind, text }];
    listeners.forEach((l) => l());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: () => entries,
};
