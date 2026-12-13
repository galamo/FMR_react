/**
 * A tiny external store for render-pipeline events.
 *
 * Components log while they render, but the timeline must not re-render
 * *during* someone else's render (React warns about that). So entries are
 * buffered and published in a microtask, after React has finished its work.
 */
export type Phase = 'render' | 'layout effect' | 'effect' | 'mount' | 'unmount' | 'note';

export interface LogEntry {
  id: number;
  at: number; // ms since page load
  component: string;
  phase: Phase;
  detail?: string;
}

const MAX_ENTRIES = 300;
let pending: LogEntry[] = [];
let published: readonly LogEntry[] = [];
let nextId = 1;
let scheduled = false;
const listeners = new Set<() => void>();

function flush() {
  scheduled = false;
  published = [...published, ...pending].slice(-MAX_ENTRIES);
  pending = [];
  listeners.forEach((listener) => listener());
}

export function logEvent(component: string, phase: Phase, detail?: string): void {
  pending.push({ id: nextId++, at: Math.round(performance.now()), component, phase, detail });
  if (!scheduled) {
    scheduled = true;
    queueMicrotask(flush);
  }
}

/** Mark a user action, so the timeline shows what triggered the work below it. */
export function logInteraction(label: string): void {
  logEvent('▶ you', 'note', label);
}

export function clearLog(): void {
  pending = [];
  published = [];
  listeners.forEach((listener) => listener());
}

export function subscribeToLog(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getLogSnapshot(): readonly LogEntry[] {
  return published;
}
