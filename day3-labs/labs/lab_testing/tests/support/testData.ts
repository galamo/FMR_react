import type { Role, User } from '../../src/app/types';

export const adminRole: Role = { id: 'admin', name: 'Admin', permissions: ['users:read', 'users:write', 'roles:write'] };
export const viewerRole: Role = { id: 'viewer', name: 'Viewer', permissions: ['users:read'] };
export const roles = [adminRole, viewerRole];

/** Every test says only what matters to it: makeUser({ name: 'Ada' }) */
export function makeUser(changes: Partial<User> = {}): User {
  return { id: 'u1', name: 'Ada Cohen', email: 'ada@shopops.dev', roleIds: ['admin'], ...changes };
}
