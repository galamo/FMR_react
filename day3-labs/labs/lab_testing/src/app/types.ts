export const PERMISSIONS = ['users:read', 'users:write', 'roles:write'] as const;

/** 'users:read' | 'users:write' | 'roles:write' */
export type Permission = (typeof PERMISSIONS)[number];

/** Record makes TypeScript check that every permission has a label. */
export const PERMISSION_LABELS: Record<Permission, string> = {
  'users:read': 'View users',
  'users:write': 'Edit users',
  'roles:write': 'Edit roles',
};

export interface Role {
  id: string;
  name: string;
  permissions: readonly Permission[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  roleIds: readonly string[];
}

/** What a form creates. The server adds the id. */
export type UserDraft = Omit<User, 'id'>;
export type RoleDraft = Omit<Role, 'id'>;
