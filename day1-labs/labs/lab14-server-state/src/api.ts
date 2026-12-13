/**
 * GET /api/notes?query=all|empty|broken|slow   (lab API, api/routes.ts)
 *   all, empty, broken → 400 ms    slow → 2000 ms    broken → HTTP 500 { error: 'failed to load' }
 */
import { getJson } from '@shared/api';
import type { Note, NoteQuery } from '@shared/contracts/syllabus';

export type { Note, NoteQuery } from '@shared/contracts/syllabus';

export function fetchNotes(query: NoteQuery, signal?: AbortSignal): Promise<Note[]> {
  return getJson(`/api/notes?query=${query}`, { signal }) as Promise<Note[]>;
}

/** Records which query actually reached setData, in order: the proof for "Slow then All". */
let commits: readonly string[] = [];
const listeners = new Set<() => void>();
export const commitLog = {
  add(query: NoteQuery) {
    console.log('commit', query);
    commits = [...commits, query];
    listeners.forEach((l) => l());
  },
  clear() {
    commits = [];
    listeners.forEach((l) => l());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: () => commits,
};
