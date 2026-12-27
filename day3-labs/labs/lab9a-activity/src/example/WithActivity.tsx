import { Activity, useState } from 'react';
import { Intro } from '@shared/ui/LabInfo';
import { ConnectionMonitor, LiveTab, NotesTab, OrdersTab, TabBar, type TabId } from './tabs';

export function WithActivity() {
  const [tab, setTab] = useState<TabId>('orders');
  const modeOf = (id: TabId) => (tab === id ? 'visible' : 'hidden');

  return (
    <>
      <Intro kind="with" title="Activity hides a tab and keeps it">
        Do the same clicks. The filter, the draft and the message count survive, and the live feed still disconnects while hidden.
      </Intro>
      <TabBar tab={tab} onChange={setTab} />
      <div className="grid-2">
        <div>
          {/* The three tab components are exactly the same as in WithoutActivity. */}
          <Activity mode={modeOf('orders')}>
            <OrdersTab />
          </Activity>
          <Activity mode={modeOf('notes')}>
            <NotesTab />
          </Activity>
          <Activity mode={modeOf('live')}>
            <LiveTab />
          </Activity>
        </div>
        <ConnectionMonitor />
      </div>
    </>
  );
}
