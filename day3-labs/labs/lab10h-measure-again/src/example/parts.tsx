import { useState } from 'react';
import { ordersPerCity, type User } from './users';

export function CityChart({ users }: { users: readonly User[] }) {
  const cities = ordersPerCity(users);
  return (
    <ul className="row list-plain">
      {cities.map(({ city, score }) => (
        <li key={city} className="badge">
          {city}: {score}
        </li>
      ))}
    </ul>
  );
}

const ROW_HEIGHT = 32;
const LIST_HEIGHT = 320;
const rowStyle = { height: ROW_HEIGHT, display: 'flex', gap: 16, alignItems: 'center' } as const;

function UserRow({ user, top }: { user: User; top?: number }) {
  return (
    <div className="user-row" style={top === undefined ? rowStyle : { ...rowStyle, position: 'absolute', top, left: 0, right: 0 }}>
      <span>{user.name}</span>
      <span className="muted">{user.city}</span>
      <span className="count">{user.orders} orders</span>
    </div>
  );
}

/** Every user is in the DOM. */
export function FullList({ users }: { users: readonly User[] }) {
  return (
    <div style={{ height: LIST_HEIGHT, overflow: 'auto' }}>
      {users.map((user) => (
        <UserRow key={user.id} user={user} />
      ))}
    </div>
  );
}

/** Only the rows you can see are in the DOM. Module 11 explains how it works. */
export function VirtualList({ users }: { users: readonly User[] }) {
  const [scrollTop, setScrollTop] = useState(0);
  const first = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - 3);
  const visible = users.slice(first, first + Math.ceil(LIST_HEIGHT / ROW_HEIGHT) + 6);
  return (
    <div style={{ height: LIST_HEIGHT, overflow: 'auto' }} onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}>
      <div style={{ height: users.length * ROW_HEIGHT, position: 'relative' }}>
        {visible.map((user, i) => (
          <UserRow key={user.id} user={user} top={(first + i) * ROW_HEIGHT} />
        ))}
      </div>
    </div>
  );
}
