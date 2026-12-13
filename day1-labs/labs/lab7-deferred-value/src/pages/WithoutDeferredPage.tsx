import { useState } from 'react';
import { Card } from '@shared/ui/Card';
import { useKeystrokeLag } from '@shared/ui/perf';
import { SearchHeader } from '../components/SearchHeader';
import { SlowResults } from '../components/SlowResults';

/**
 * ❌ One state drives both the input and the slow list.
 * Every keystroke re-renders the list synchronously (≈ 300 ms). The browser cannot paint
 * the typed letter until that render finishes, so the input lags and letters "jump in".
 */
export function WithoutDeferredPage() {
  const [query, setQuery] = useState('');
  const lag = useKeystrokeLag(query);

  return (
    <div className="stack" style={{ gap: '1rem' }}>
      <div className="callout callout-danger">
        <strong>Without <code>useDeferredValue</code>.</strong> Type quickly. The input freezes, the heartbeat stops pulsing, and keystroke → screen is
        ~300 ms or more. Code: <code>src/pages/WithoutDeferredPage.tsx</code>
      </div>
      <Card title="Product search">
        <div className="stack" style={{ gap: '1rem' }}>
          <SearchHeader value={query} onChange={setQuery} onKeyDown={lag.onKeyDown} lagRef={lag.outputRef} />
          <SlowResults query={query} />
        </div>
      </Card>
    </div>
  );
}
