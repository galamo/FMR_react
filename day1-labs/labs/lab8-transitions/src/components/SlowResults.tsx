import { memo } from 'react';
import { busyWait } from '@shared/ui/perf';
import { searchCatalog } from '../catalog';

export const ROWS_SHOWN = 250;
/** Artificial cost per row. 250 rows × 1.2 ms ≈ 300 ms per render of the list. */
const MS_PER_ROW = 1.2;

/**
 * An intentionally SLOW list. Each row burns ~1 ms while rendering, like a row with
 * heavy formatting, charts or many children would.
 *
 * `memo` matters for useDeferredValue: during the urgent render the deferred `query`
 * prop is unchanged, so React can skip this whole subtree and paint the input at once.
 */
export const SlowResults = memo(function SlowResults({ query }: { query: string }) {
  const matches = searchCatalog(query);
  const shown = matches.slice(0, ROWS_SHOWN);
  return (
    <div className="stack">
      <p className="small muted">
        {matches.length.toLocaleString()} matches for <code>{query || '(empty)'}</code>, showing {shown.length}
      </p>
      <ul className="list-plain small" style={{ maxHeight: 360, overflow: 'auto' }}>
        {shown.map((item) => (
          <SlowRow key={item.id} name={item.name} query={query} />
        ))}
      </ul>
    </div>
  );
});

function SlowRow({ name, query }: { name: string; query: string }) {
  busyWait(MS_PER_ROW);
  const q = query.trim().toLowerCase();
  const at = q ? name.toLowerCase().indexOf(q) : -1;
  return (
    <li>
      {at < 0 ? (
        name
      ) : (
        <>
          {name.slice(0, at)}
          <mark>{name.slice(at, at + q.length)}</mark>
          {name.slice(at + q.length)}
        </>
      )}
    </li>
  );
}
