import { useMemo } from 'react';
import { busyWait } from '@shared/ui/perf';

/** The render cost of each part, in ms. Fake, so that every computer shows the same picture. */
const COST = { Header: 2, SearchInput: 1, UsersTable: 35, AnalyticsChart: 85, Sidebar: 7 } as const;

const USERS = Array.from({ length: 200 }, (_, i) => `${['Dana', 'Chen', 'Omer', 'Noa', 'React Fan'][i % 5]} ${i + 1}`);

export function Header() {
  busyWait(COST.Header);
  return <h3>ShopOps dashboard</h3>;
}

export function SearchInput({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  busyWait(COST.SearchInput);
  return (
    <label className="row">
      Search users
      <input value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

export function UsersTable({ search }: { search: string }) {
  busyWait(COST.UsersTable);
  const found = useMemo(() => USERS.filter((name) => name.toLowerCase().includes(search.toLowerCase())), [search]);
  return (
    <p>
      {found.length} users: {found.slice(0, 4).join(', ')}
    </p>
  );
}

export function AnalyticsChart() {
  busyWait(COST.AnalyticsChart);
  return (
    <svg viewBox="0 0 200 60" width={200} role="img" aria-label="Sales this week">
      {[20, 35, 28, 50, 44].map((height, i) => (
        <rect key={i} x={i * 40 + 4} y={60 - height} width={32} height={height} fill="var(--primary)" />
      ))}
    </svg>
  );
}

export function Sidebar() {
  busyWait(COST.Sidebar);
  return <p className="muted">Orders · Users · Settings</p>;
}
