import { busyWait } from '@shared/ui/perf';

// The three parts of the page. Do not change this file.

const ORDERS = ['ORD-1 Dana', 'ORD-2 Chen', 'ORD-3 Omer'];

interface ToolbarProps {
  search: string;
  onSearch: (search: string) => void;
  currency: string;
  onCurrency: (currency: string) => void;
}

export function Toolbar({ search, onSearch, currency, onCurrency }: ToolbarProps) {
  busyWait(2);
  return (
    <div className="row">
      <label className="row">
        Search
        <input value={search} onChange={(event) => onSearch(event.target.value)} />
      </label>
      <label className="row">
        Currency
        <select value={currency} onChange={(event) => onCurrency(event.target.value)}>
          <option>USD</option>
          <option>EUR</option>
        </select>
      </label>
    </div>
  );
}

export function OrdersTable({ search }: { search: string }) {
  busyWait(15);
  return (
    <ul>
      {ORDERS.filter((order) => order.toLowerCase().includes(search.toLowerCase())).map((order) => (
        <li key={order}>{order}</li>
      ))}
    </ul>
  );
}

export interface ChartOptions {
  currency: string;
  color: string;
}

export function RevenueChart({ options }: { options: ChartOptions }) {
  busyWait(120);
  return <p style={{ color: options.color }}>Revenue in {options.currency}</p>;
}
