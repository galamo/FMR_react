import { useEffect, useState } from 'react';
import { isAbortError } from '@shared/api';
import type { VitalsUser } from '@shared/contracts/syllabus';
import { busyWait } from '@shared/ui/perf';
import { fetchVitalsUsers } from '../data';

function useVitalsUsers() {
  const [users, setUsers] = useState<VitalsUser[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetchVitalsUsers(controller.signal).then(setUsers, (e: unknown) => {
      if (!isAbortError(e)) setError(e instanceof Error ? e.message : String(e));
    });
    return () => controller.abort();
  }, []);
  return { users, error };
}

/**
 * ❌ Hurts the vitals:
 *  - CLS: nothing reserves space; 700 ms after the rows render, a tall banner is inserted ABOVE
 *    the search box and the list, pushing every visible row down.
 *  - INP: every row does ~4 ms of work on each render, so a keystroke in Search blocks ~120 ms+.
 */
export function UsersSlow() {
  const { users, error } = useVitalsUsers();
  const [query, setQuery] = useState('');
  const [showBanner, setShowBanner] = useState(false);
  const visible = (users ?? []).filter((u) => u.name.toLowerCase().includes(query.toLowerCase()));

  // A "promo" that arrives a little after the rows, like a late ad or cookie banner.
  useEffect(() => {
    if (!users) return;
    const id = setTimeout(() => setShowBanner(true), 700);
    return () => clearTimeout(id);
  }, [users]);

  return (
    <section className="card stack" aria-label="Users">
      <h2>Users</h2>
      {users && showBanner && (
        <div className="callout callout-info" style={{ fontSize: '1.2rem', padding: '1.5rem', minHeight: '60vh' }}>
          <strong>Featured: {users.length} users loaded.</strong>
          <p>This promo banner arrived with the data and was inserted above the search box, pushing everything below it down by more than half a screen.</p>
        </div>
      )}
      <label className="field">
        Search
        <input value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      {error && <p className="callout callout-danger">Error: {error}</p>}
      {!users && !error && <p>Loading users…</p>}
      {visible.map((u) => (
        <SlowUserRow key={u.id} user={u} />
      ))}
    </section>
  );
}

function SlowUserRow({ user }: { user: VitalsUser }) {
  busyWait(4);
  return (
    <article>
      <h3>{user.name}</h3>
      <p>{user.bio}</p>
    </article>
  );
}

/**
 * ✅ Friendlier to the vitals:
 *  - CLS: the list area reserves its height while loading (skeleton), and the summary line
 *    has a fixed slot, so nothing above the content moves.
 *  - INP: rows are plain (no extra work), so filtering is cheap.
 */
export function UsersFast() {
  const { users, error } = useVitalsUsers();
  const [query, setQuery] = useState('');
  const visible = (users ?? []).filter((u) => u.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <section className="card stack" aria-label="Users">
      <h2>Users</h2>
      <p className="muted" style={{ minHeight: '1.6em', margin: 0 }}>
        {users ? `${users.length} users loaded.` : ''}
      </p>
      <label className="field">
        Search
        <input value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      {error && <p className="callout callout-danger">Error: {error}</p>}
      <div style={{ minHeight: 1200 }}>
        {!users && !error && (
          <>
            <p>Loading users…</p>
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="skeleton" style={{ height: 150, marginBottom: 12 }} />
            ))}
          </>
        )}
        {visible.map((u) => (
          <article key={u.id}>
            <h3>{u.name}</h3>
            <p>{u.bio}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
