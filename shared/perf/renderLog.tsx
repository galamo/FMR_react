import { Profiler, useSyncExternalStore, type ProfilerOnRenderCallback, type ReactNode } from 'react';
import './perf.css';

/** The six values React passes to `<Profiler onRender>`, as one object. */
export interface RenderEntry {
  id: string;
  phase: 'mount' | 'update' | 'nested-update';
  actualDuration: number;
  baseDuration: number;
  startTime: number;
  commitTime: number;
}

export interface RenderLog {
  onRender: ProfilerOnRenderCallback;
  getEntries: () => readonly RenderEntry[];
  subscribe: (listener: () => void) => () => void;
  clear: () => void;
}

/**
 * Keeps the last renders outside React state.
 * Listeners are told in a later task, so the log never becomes part of the commit it measures.
 */
export function createRenderLog(limit = 200): RenderLog {
  let entries: readonly RenderEntry[] = [];
  const listeners = new Set<() => void>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const notify = () => {
    timer ??= setTimeout(() => {
      timer = undefined;
      listeners.forEach((listener) => listener());
    }, 0);
  };
  return {
    onRender: (id, phase, actualDuration, baseDuration, startTime, commitTime) => {
      entries = [...entries, { id, phase, actualDuration, baseDuration, startTime, commitTime }].slice(-limit);
      notify();
    },
    getEntries: () => entries,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    clear: () => {
      entries = [];
      notify();
    },
  };
}

export function useRenderLog(log: RenderLog): readonly RenderEntry[] {
  return useSyncExternalStore(log.subscribe, log.getEntries);
}

/** One measured part of the page. */
export function Measured({ log, id, children }: { log: RenderLog; id: string; children: ReactNode }) {
  return (
    <Profiler id={id} onRender={log.onRender}>
      {children}
    </Profiler>
  );
}

export const ms = (value: number) => `${value.toFixed(1)} ms`;

export interface Commit {
  commitTime: number;
  parts: readonly RenderEntry[];
  total: number;
}

/** Entries with the same commitTime belong to the same commit. */
export function toCommits(entries: readonly RenderEntry[]): Commit[] {
  const commits = new Map<number, RenderEntry[]>();
  for (const entry of entries) {
    const parts = commits.get(entry.commitTime) ?? [];
    parts.push(entry);
    commits.set(entry.commitTime, parts);
  }
  return [...commits].map(([commitTime, parts]) => ({
    commitTime,
    parts,
    total: parts.reduce((sum, part) => sum + part.actualDuration, 0),
  }));
}

/** A small Profiler inside the page: the last commits, and the ranked parts of the newest one. */
export function CommitPanel({ log }: { log: RenderLog }) {
  const commits = toCommits(useRenderLog(log)).slice(-8);
  const last = commits.at(-1);
  const max = Math.max(1, ...commits.map((commit) => commit.total));
  const ranked = last ? [...last.parts].sort((a, b) => b.actualDuration - a.actualDuration) : [];
  return (
    <section className="card" aria-label="Commits">
      <header className="card-header">
        <h2>Commits</h2>
        <button type="button" className="btn" onClick={log.clear}>
          Clear
        </button>
      </header>
      {!last && <p className="muted">Nothing rendered yet.</p>}
      <div className="commit-bars" aria-hidden="true">
        {commits.map((commit) => (
          <div key={commit.commitTime} className="commit-bar">
            <span className="small">{Math.round(commit.total)}</span>
            <i style={{ height: `${(commit.total / max) * 90 + 2}px` }} />
          </div>
        ))}
      </div>
      {last && (
        <table>
          <caption>Last commit, slowest first: {ms(last.total)}</caption>
          <thead>
            <tr>
              <th>Part</th>
              <th>Phase</th>
              <th className="num">Render time</th>
              <th className="num">Share</th>
            </tr>
          </thead>
          <tbody>
            {ranked.map((part) => (
              <tr key={part.id}>
                <td>{part.id}</td>
                <td>{part.phase}</td>
                <td className="num">{ms(part.actualDuration)}</td>
                <td className="num">{last.total > 0 ? Math.round((part.actualDuration / last.total) * 100) : 0}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
