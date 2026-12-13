/**
 * TODO 3: read the user from the host store with useHostStore. Delete the local copy.
 */
import { useState } from 'react';
import { TENANT_NAMES } from '@shared/contracts/day2';
import type { HostSession, HostStore } from './hostStore';

export function OrdersWidget({ session }: { session: HostStore<HostSession> }) {
  const [user] = useState(session.get().user); // ❌ read once, never updated

  return (
    <p data-testid="orders-widget" style={{ margin: 0 }}>
      Orders for <strong>{TENANT_NAMES[user.tenantId]}</strong>, signed in as <strong>{user.name}</strong>.
    </p>
  );
}
