/** Mirrors the tick console.logs on screen, so the leak is visible without DevTools. */
let lines: readonly string[] = [];
const listeners = new Set<() => void>();

export const tickLog = {
  add(line: string) {
    console.log(line);
    lines = [`${new Date().toISOString().slice(11, 19)}  ${line}`, ...lines].slice(0, 10);
    listeners.forEach((l) => l());
  },
  clear() {
    lines = [];
    listeners.forEach((l) => l());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: () => lines,
};
