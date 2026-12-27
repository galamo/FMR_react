import { memo, useState } from 'react';
import { Card } from '@shared/ui/Card';
import { Measured, type RenderLog } from '@shared/perf/renderLog';
import { AnalyticsChart, Header, SearchInput, Sidebar, UsersTable } from './parts';

/** Without: the state is at the top, so every part renders on every key. */
export function SlowDashboard({ log }: { log: RenderLog }) {
  const [search, setSearch] = useState('');
  return (
    <Card title="Dashboard">
      <Measured log={log} id="Header"><Header /></Measured>
      <Measured log={log} id="SearchInput"><SearchInput value={search} onChange={setSearch} /></Measured>
      <Measured log={log} id="UsersTable"><UsersTable search={search} /></Measured>
      <Measured log={log} id="AnalyticsChart"><AnalyticsChart /></Measured>
      <Measured log={log} id="Sidebar"><Sidebar /></Measured>
    </Card>
  );
}

const MemoHeader = memo(Header);
const MemoChart = memo(AnalyticsChart);
const MemoSidebar = memo(Sidebar);

/** With: the parts that do not use `search` skip the render. */
export function FastDashboard({ log }: { log: RenderLog }) {
  const [search, setSearch] = useState('');
  return (
    <Card title="Dashboard">
      <Measured log={log} id="Header"><MemoHeader /></Measured>
      <Measured log={log} id="SearchInput"><SearchInput value={search} onChange={setSearch} /></Measured>
      <Measured log={log} id="UsersTable"><UsersTable search={search} /></Measured>
      <Measured log={log} id="AnalyticsChart"><MemoChart /></Measured>
      <Measured log={log} id="Sidebar"><MemoSidebar /></Measured>
    </Card>
  );
}
