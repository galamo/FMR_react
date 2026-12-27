import { PERMISSIONS, type Permission, type Role, type User } from './types';

/** The roles of one user, in the order of the roles list. */
export function rolesOf(user: User, roles: readonly Role[]): Role[] {
  return roles.filter((role) => user.roleIds.includes(role.id));
}

/** Everything a user may do: the permissions of all their roles, without duplicates. */
export function permissionsOf(user: User, roles: readonly Role[]): Permission[] {
  const userRoles = rolesOf(user, roles);
  return PERMISSIONS.filter((permission) => userRoles.some((role) => role.permissions.includes(permission)));
}
