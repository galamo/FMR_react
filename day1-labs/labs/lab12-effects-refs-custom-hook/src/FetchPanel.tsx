import { useState } from 'react';
import type { DemoPost, DemoUser } from '@shared/contracts/syllabus';
import { useFetch, useFetchNaive } from './useFetch';

type Resource = 'users' | 'posts';
type Item = DemoUser | DemoPost;
const label = (item: Item) => ('name' in item ? item.name : item.title);

function ResourcePicker({ resource, onChange, slowUsers, onSlowUsers }: { resource: Resource; onChange: (r: Resource) => void; slowUsers: boolean; onSlowUsers: (v: boolean) => void }) {
  return (
    <div className="row" style={{ alignItems: 'end' }}>
      <label className="field">
        Resource
        <select value={resource} onChange={(e) => onChange(e.target.value === 'posts' ? 'posts' : 'users')}>
          <option value="users">Users</option>
          <option value="posts">Posts</option>
        </select>
      </label>
      <label className="row small">
        <input type="checkbox" checked={slowUsers} onChange={(e) => onSlowUsers(e.target.checked)} />
        Make Users slow (2.5 s) to force a late answer
      </label>
    </div>
  );
}

function ItemList({ items }: { items: readonly Item[] }) {
  return (
    <ul>
      {items.slice(0, 5).map((item) => (
        <li key={item.id}>{label(item)}</li>
      ))}
    </ul>
  );
}

/** ✅ Reads only the hook result: no second copy of the data here. */
export function FetchPanel() {
  const [resource, setResource] = useState<Resource>('users');
  const [slowUsers, setSlowUsers] = useState(false);
  const { data, loading, error, refetch } = useFetch<Item[]>(`/api/${resource}`, resource === 'users' && slowUsers ? 2500 : undefined);

  return (
    <section className="card stack" aria-label="Fetch hook">
      <h2>
        Fetch hook <span className="badge badge-success">useFetch: abort + derived loading</span>
      </h2>
      <ResourcePicker resource={resource} onChange={setResource} slowUsers={slowUsers} onSlowUsers={setSlowUsers} />
      <div className="row">
        <button type="button" className="btn" onClick={refetch}>
          Refetch
        </button>
        <span className="muted small">Showing: {resource === 'users' ? 'Users' : 'Posts'}</span>
      </div>
      {loading && <p>Loading…</p>}
      {error && <p className="callout callout-danger">Error: {error}</p>}
      {data && <ItemList items={data} />}
    </section>
  );
}

export function NaiveFetchPanel() {
  const [resource, setResource] = useState<Resource>('users');
  const [slowUsers, setSlowUsers] = useState(true);
  const { data, loading, error } = useFetchNaive<Item[]>(`/api/${resource}`, resource === 'users' && slowUsers ? 2500 : undefined);
  const showsWrongData = data != null && data.length > 0 && ('name' in data[0]! ? 'users' : 'posts') !== resource;

  return (
    <section className="card stack" aria-label="Fetch without abort">
      <h2>
        Fetch in an effect <span className="badge badge-danger">no abort, no stale check</span>
      </h2>
      <ResourcePicker resource={resource} onChange={setResource} slowUsers={slowUsers} onSlowUsers={setSlowUsers} />
      <span className="muted small">Showing: {resource === 'users' ? 'Users' : 'Posts'}</span>
      {loading && <p>Loading…</p>}
      {error && <p className="callout callout-danger">Error: {error}</p>}
      {showsWrongData && <p className="callout callout-danger">✗ The label says {resource}, but the list shows the other resource.</p>}
      {data && <ItemList items={data} />}
      <p className="demo-note">Reload, then switch to Posts right away: Posts appears, then the slow Users answer lands on top of it.</p>
    </section>
  );
}
