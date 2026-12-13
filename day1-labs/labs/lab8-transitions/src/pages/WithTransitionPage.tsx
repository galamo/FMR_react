import { useState, useTransition } from 'react';
import { Card } from '@shared/ui/Card';
import { Heartbeat, useKeystrokeLag } from '@shared/ui/perf';
import { ClickLogView, useClickLog } from '../components/ClickLog';
import { SlowResults } from '../components/SlowResults';
import { ContactTab, OverviewTab, SlowOrders } from '../components/SlowOrders';
import { TabBar, type TabId } from '../components/TabBar';

/**
 * ✅ startTransition marks a state update as NON-urgent.
 *  - Tabs: React renders "Orders" in the background. The old tab stays on screen and
 *    isPending is true. A click on "Contact" interrupts and discards that render.
 *  - Search: TWO states. `text` (urgent) feeds the input; `query` (transition) feeds
 *    the slow list. You own the setter, so you choose which update can wait.
 */
export function WithTransitionPage() {
  const [tab, setTab] = useState<TabId>('overview');
  const [pendingTab, setPendingTab] = useState<TabId | null>(null);
  const [isTabPending, startTabTransition] = useTransition();
  const clicks = useClickLog();

  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  const [isSearchPending, startSearchTransition] = useTransition();
  const { onKeyDown: markKeystroke, outputRef: lagRef } = useKeystrokeLag(text);

  return (
    <div className="stack" style={{ gap: '1rem' }}>
      <div className="callout callout-success">
        <strong>With <code>useTransition</code>.</strong> Same clicks: Orders, then Contact. The page never freezes, Orders shows a pending spinner, and
        Contact wins immediately. Then type in the search. Code: <code>src/pages/WithTransitionPage.tsx</code>
      </div>

      <Card title="1 · Tabs" actions={<Heartbeat />}>
        <div className="stack" style={{ gap: '0.75rem' }}>
          <TabBar
            active={tab}
            pending={isTabPending ? pendingTab : null}
            onSelect={(id, clickedAt) => {
              clicks.log(id, clickedAt);
              setPendingTab(id); // urgent: show which tab is on its way
              startTabTransition(() => {
                setTab(id); // non-urgent: can be interrupted by the next click
              });
            }}
          />
          <div role="tabpanel" className={isTabPending ? 'stale' : undefined}>
            {tab === 'orders' ? <SlowOrders /> : tab === 'contact' ? <ContactTab /> : <OverviewTab />}
          </div>
          <ClickLogView entries={clicks.entries} />
        </div>
      </Card>

      <Card title="2 · Search">
        <div className="stack" style={{ gap: '0.75rem' }}>
          <label className="field">
            Search 5,000 products
            <input
              type="search"
              value={text}
              onKeyDown={markKeystroke}
              onChange={(e) => {
                const value = e.target.value;
                setText(value); // urgent: the input
                startSearchTransition(() => setQuery(value)); // non-urgent: the slow list
              }}
              placeholder="Type fast: wireless pro…"
            />
          </label>
          <span className="small">
            keystroke → screen: <span ref={lagRef}>–</span>
            {isSearchPending && (
              <>
                {' '}
                · <span className="spinner" /> updating list…
              </>
            )}
          </span>
          <div className={isSearchPending ? 'stale' : undefined}>
            <SlowResults query={query} />
          </div>
        </div>
      </Card>
    </div>
  );
}
