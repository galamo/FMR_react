import { useEffect, useState } from 'react';
import { isAbortError } from '@shared/api';
import { commitLog, fetchNotes, type Note, type NoteQuery } from './api';

interface Result {
  key: string;
  data: Note[] | null;
  error: string | null;
}

/**
 * ✅ One owner for the server payload.
 *  - One AbortController per Effect run; cleanup aborts it. AbortError → no setState.
 *  - The stored result remembers WHICH request produced it (`key`). If it is not the current
 *    request, we are loading: the old list is never rendered under a new query.
 *  - `run` lets the same button reload (clicking "All" twice).
 */
export function useNotes(query: NoteQuery, run: number) {
  const [result, setResult] = useState<Result | null>(null);
  const key = `${query}#${run}`;

  useEffect(() => {
    const controller = new AbortController();
    fetchNotes(query, controller.signal).then(
      (notes) => {
        commitLog.add(query);
        setResult({ key, data: notes, error: null });
      },
      (error: unknown) => {
        if (isAbortError(error)) return;
        setResult({ key, data: null, error: error instanceof Error ? error.message : String(error) });
      },
    );
    return () => controller.abort();
  }, [query, key]);

  const current = result?.key === key ? result : null;
  return { data: current?.data ?? null, loading: current === null, error: current?.error ?? null };
}

/**
 * ❌ No abort, no "which request is this", error and data never reset.
 * Whatever answers LAST wins, even if the user moved on.
 */
export function useNotesNaive(query: NoteQuery, run: number) {
  const [data, setData] = useState<Note[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchNotes(query).then(
      (notes) => {
        commitLog.add(query);
        setData(notes);
      },
      (e: unknown) => setError(e instanceof Error ? e.message : String(e)),
    );
  }, [query, run]);

  return { data, loading: data === null && error === null, error };
}
