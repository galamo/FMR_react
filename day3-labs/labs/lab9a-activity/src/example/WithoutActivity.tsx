import { useState } from 'react';
import { Intro } from '@shared/ui/LabInfo';
import { ConnectionMonitor, LiveTab, NotesTab, OrdersTab, TabBar, type TabId } from './tabs';

export function WithoutActivity() {
  const [tab, setTab] = useState<TabId>('orders');

  return (
    <>
      <Intro kind="without" title="Closing a tab destroys it">
        Filter the orders, type a note, then switch tabs and come back. The filter and the draft are gone.
      </Intro>
      <TabBar tab={tab} onChange={setTab} />
      <div className="grid-2">
        <div>
          {/* && unmounts the tab: its state, its DOM and its Effects all go. */}
          {tab === 'orders' && <OrdersTab />}
          {tab === 'notes' && <NotesTab />}
          {tab === 'live' && <LiveTab />}
        </div>
        <ConnectionMonitor />
      </div>
    </>
  );
}
