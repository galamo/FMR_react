/**
 * TODO 3: read the user from the host store with useHostStore. Delete the local copy.
 */
import { useState } from 'react';
import { HOST_USERS, type HostSession, type HostStore } from './hostStore';

export function HeaderWidget({ session }: { session: HostStore<HostSession> }) {
  const [user, setUser] = useState(session.get().user); // ❌ a private copy of host-owned state

  return (
    <div className="row" style={{ justifyContent: 'space-between' }}>
      <strong>ShopOps header</strong>
      <label className="row small">
        Signed in as
        <select
          value={user.id}
          onChange={(e) => {
            const next = HOST_USERS.find((u) => u.id === e.target.value);
            if (!next) return;
            setUser(next);
            session.set({ user: next });
          }}
        >
          {HOST_USERS.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
