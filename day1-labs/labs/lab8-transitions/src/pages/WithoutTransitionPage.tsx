import { useState } from 'react';
import { Card } from '@shared/ui/Card';
import { Heartbeat, useKeystrokeLag } from '@shared/ui/perf';
import { ClickLogView, useClickLog } from '../components/ClickLog';
import { SlowResults } from '../components/SlowResults';
import { ContactTab, OverviewTab, SlowOrders } from '../components/SlowOrders';
import { TabBar, type TabId } from '../components/TabBar';

/**
 * ❌ Plain state updates. Both are urgent, so React renders them synchronously:
 *  - Tabs: clicking "Orders" blocks the page for ≈ 600 ms. A click on "Contact" during that
 *    time waits in the queue, then Orders flashes on screen before Contact replaces it.
 *  - Search: one state feeds the input and the slow list, so typing stutters.
 */
export function WithoutTransitionPage() {
  const [tab, setTab] = useState<TabId>('overview');
  const clicks = useClickLog();

  const [query, setQuery] = useState('');
  const { onKeyDown: markKeystroke, outputRef: lagRef } = useKeystrokeLag(query);

  return (
    <div className="stack" style={{ gap: '1rem' }}>
      <div className="callout callout-danger">
        <strong>Without <code>useTransition</code>.</strong> Click <strong>Orders (slow)</strong> and then <strong>Contact</strong> right away: the page
        freezes and your second click is handled late. Then type in the search. Code: <code>src/pages/WithoutTransitionPage.tsx</code>
      </div>

      <Card title="1 · Tabs" actions={<Heartbeat />}>
        <div className="stack" style={{ gap: '0.75rem' }}>
          <TabBar
            active={tab}
            onSelect={(id, clickedAt) => {
              clicks.log(id, clickedAt);
              setTab(id); // urgent: React must finish rendering this tab before anything else
            }}
          />
          <div role="tabpanel">{tab === 'orders' ? <SlowOrders /> : tab === 'contact' ? <ContactTab /> : <OverviewTab />}</div>
          <ClickLogView entries={clicks.entries} />
        </div>
      </Card>

      <Card title="2 · Search">
        <div className="stack" style={{ gap: '0.75rem' }}>
          <label className="field">
            Search 5,000 products
            <input type="search" value={query} onKeyDown={markKeystroke} onChange={(e) => setQuery(e.target.value)} placeholder="Type fast: wireless pro…" />
          </label>
          <span className="small">
            keystroke → screen: <span ref={lagRef}>–</span>
          </span>
          <SlowResults query={query} />
        </div>
      </Card>
    </div>
  );
}
