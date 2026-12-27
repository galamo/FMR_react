import { useEffect, useState } from 'react';
import type { Role, RoleDraft, User, UserDraft } from './types';
import * as api from './usersApi';

/** Loads users and roles, and keeps the lists up to date after every change. */
export function useUserManagement() {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [attempt, setAttempt] = useState(1);

  useEffect(() => {
    let ignore = false;
    Promise.all([api.listUsers(), api.listRoles()]).then(
      ([loadedUsers, loadedRoles]) => {
        if (ignore) return;
        setUsers(loadedUsers);
        setRoles(loadedRoles);
        setStatus('ready');
      },
      () => {
        if (!ignore) setStatus('error');
      },
    );
    return () => {
      ignore = true;
    };
  }, [attempt]);

  return {
    status,
    users,
    roles,
    retry() {
      setStatus('loading');
      setAttempt((n) => n + 1);
    },
    async createUser(draft: UserDraft) {
      const created = await api.createUser(draft);
      setUsers((list) => [...list, created]);
    },
    async updateUser(id: string, draft: UserDraft) {
      const updated = await api.updateUser(id, draft);
      setUsers((list) => list.map((user) => (user.id === id ? updated : user)));
    },
    async removeUser(id: string) {
      await api.removeUser(id);
      setUsers((list) => list.filter((user) => user.id !== id));
    },
    async createRole(draft: RoleDraft) {
      const created = await api.createRole(draft);
      setRoles((list) => [...list, created]);
    },
  };
}
