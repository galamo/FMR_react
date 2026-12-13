/**
 * The 3 call sites. TODO 4: rewrite them with the slots once OrderPanel is composable.
 * Region names must stay: "Today's orders", "Flagged orders", "Archive".
 */
import { useState } from 'react';
import { OrderPanel } from './OrderPanel';

export function TodayPanel() {
  return (
    <OrderPanel
      headerTitle="Today's orders"
      headerIcon="📦"
      headerBadge="4"
      body={<p>ORD-2041 · ORD-2043 · ORD-2047 · ORD-2050</p>}
      footerButtons={[{ label: 'Export', onClick: () => {}, variant: 'primary' }]}
    />
  );
}

export function FlaggedPanel() {
  return <OrderPanel headerTitle="Flagged orders" headerSubtitle="needs review" collapsible startCollapsed body={<p>ORD-2045: address mismatch</p>} compact />;
}

export function ArchivePanel() {
  const [archiveOpen, setArchiveOpen] = useState(false);
  return (
    <>
      <OrderPanel headerTitle="Archive" collapsible startCollapsed={!archiveOpen} onToggle={(c) => setArchiveOpen(!c)} body={<p>212 archived orders</p>} />
      <p className="small muted">Archive is {archiveOpen ? 'open' : 'closed'} (the parent should OWN this state: controlled mode).</p>
    </>
  );
}

export function Usages() {
  return (
    <div className="stack">
      <TodayPanel />
      <FlaggedPanel />
      <ArchivePanel />
    </div>
  );
}
