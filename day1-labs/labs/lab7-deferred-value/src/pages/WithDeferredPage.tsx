import { useDeferredValue, useState } from 'react';
import { Card } from '@shared/ui/Card';
import { useKeystrokeLag } from '@shared/ui/perf';
import { SearchHeader } from '../components/SearchHeader';
import { SlowResults } from '../components/SlowResults';

/**
 * ✅ useDeferredValue: the input uses `query`, the slow list uses `deferredQuery`.
 *
 * 1. Keystroke → urgent render with the NEW query and the OLD deferredQuery.
 *    SlowResults is memo'd and its prop didn't change, so React skips it: the input paints at once.
 * 2. React then re-renders in the background with deferredQuery = query.
 *    That render is interruptible: a new keystroke abandons it and starts over.
 * 3. While query !== deferredQuery the list is stale: dim it.
 */
export function WithDeferredPage() {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const isStale = query !== deferredQuery;
  const lag = useKeystrokeLag(query);

  return (
    <div className="stack" style={{ gap: '1rem' }}>
      <div className="callout callout-success">
        <strong>With <code>useDeferredValue</code>.</strong> Type just as fast. Letters appear immediately; the list catches up when you pause, dimmed
        while it is stale. Same slow list, same data. Code: <code>src/pages/WithDeferredPage.tsx</code>
      </div>
      <Card title="Product search">
        <div className="stack" style={{ gap: '1rem' }}>
          <SearchHeader
            value={query}
            onChange={setQuery}
            onKeyDown={lag.onKeyDown}
            lagRef={lag.outputRef}
            extra={
              <span>
                list shows: <code>{deferredQuery || '(empty)'}</code> {isStale && <span className="badge badge-warning">stale</span>}
              </span>
            }
          />
          <div className={isStale ? 'stale' : undefined}>
            <SlowResults query={deferredQuery} />
          </div>
        </div>
      </Card>
    </div>
  );
}
