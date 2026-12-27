'use client';

import { useState, type ReactNode } from 'react';

/** Needs state, so it is a Client Component. The rows inside were rendered on the server. */
export function OrderFilter({ rows }: { rows: { id: string; customer: string; row: ReactNode }[] }) {
  const [query, setQuery] = useState('');
  const visible = rows.filter(({ customer }) => customer.toLowerCase().includes(query.toLowerCase()));

  return (
    <>
      <label className="row">
        Customer
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try: ada" />
      </label>
      <ul className="list-plain" style={{ marginTop: '0.75rem' }}>
        {visible.map(({ id, row }) => (
          <li key={id} className="row">
            {row}
          </li>
        ))}
      </ul>
    </>
  );
}
