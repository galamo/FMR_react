import { useState } from 'react';
import { busyWait } from '@shared/ui/perf';

function useRefresh() {
  const [version, setVersion] = useState(1);
  return [version, () => setVersion((value) => value + 1)] as const;
}

export function UsersTable({ title }: { title: string }) {
  const [version, refresh] = useRefresh();
  busyWait(version % 2 === 0 ? 40 : 4);
  return <button type="button" className="btn" onClick={refresh}>{title} (version {version})</button>;
}

export function AnalyticsChart({ title }: { title: string }) {
  const [version, refresh] = useRefresh();
  busyWait(25);
  return <button type="button" className="btn" onClick={refresh}>{title} (version {version})</button>;
}

export function Sidebar({ title }: { title: string }) {
  const [version, refresh] = useRefresh();
  busyWait(1);
  return <button type="button" className="btn" onClick={refresh}>{title} (version {version})</button>;
}
