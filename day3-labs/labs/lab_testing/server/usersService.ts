import type { Role, RoleDraft, User, UserDraft } from '../src/app/types';

/** An error that the API sends to the browser with an HTTP status. */
export class HttpError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const seedRoles: readonly Role[] = [
  { id: 'admin', name: 'Admin', permissions: ['users:read', 'users:write', 'roles:write'] },
  { id: 'editor', name: 'Editor', permissions: ['users:read', 'users:write'] },
  { id: 'viewer', name: 'Viewer', permissions: ['users:read'] },
];

const seedUsers: readonly User[] = [
  { id: 'u1', name: 'Ada Cohen', email: 'ada@shopops.dev', roleIds: ['admin'] },
  { id: 'u2', name: 'Ben Levi', email: 'ben@shopops.dev', roleIds: ['editor', 'viewer'] },
  { id: 'u3', name: 'Chen Katz', email: 'chen@shopops.dev', roleIds: ['viewer'] },
];

/**
 * The rules and the data of the users API, in memory.
 * The dev server uses it (e2e tests), and so does the mock API of the integration tests.
 */
export function createUsersService() {
  let users = [...seedUsers];
  let roles = [...seedRoles];
  let nextId = 100;

  const findUser = (id: string) => {
    const user = users.find((u) => u.id === id);
    if (!user) throw new HttpError(404, 'User not found');
    return user;
  };

  const checkEmailIsFree = (email: string, ownId?: string) => {
    if (users.some((u) => u.email === email && u.id !== ownId)) {
      throw new HttpError(409, 'This email is already in use');
    }
  };

  const checkAdminIsLeft = (after: readonly User[]) => {
    if (!after.some((u) => u.roleIds.includes('admin'))) {
      throw new HttpError(409, 'At least one user must be an Admin');
    }
  };

  return {
    listUsers: () => users,
    listRoles: () => roles,
    createUser(draft: UserDraft): User {
      checkEmailIsFree(draft.email);
      const user = { ...draft, id: `u${nextId++}` };
      users = [...users, user];
      return user;
    },
    updateUser(id: string, draft: UserDraft): User {
      findUser(id);
      checkEmailIsFree(draft.email, id);
      const updated = { ...draft, id };
      const after = users.map((u) => (u.id === id ? updated : u));
      checkAdminIsLeft(after);
      users = after;
      return updated;
    },
    removeUser(id: string): void {
      findUser(id);
      const after = users.filter((u) => u.id !== id);
      checkAdminIsLeft(after);
      users = after;
    },
    createRole(draft: RoleDraft): Role {
      const role = { ...draft, id: `r${nextId++}` };
      roles = [...roles, role];
      return role;
    },
  };
}

export type UsersService = ReturnType<typeof createUsersService>;
