/**
 * Part 2 · Business rules. Still pure functions, but now the test documents a rule:
 * "a user can do everything that any of their roles allows".
 */
import { describe, expect, it } from 'vitest';
import { permissionsOf, rolesOf } from '../../src/app/permissions';
import { adminRole, makeUser, roles, viewerRole } from '../support/testData';

describe('rolesOf', () => {
  it('returns the full role objects of the user', () => {
    expect(rolesOf(makeUser({ roleIds: ['viewer'] }), roles)).toEqual([viewerRole]);
  });

  it('ignores a role id that does not exist', () => {
    expect(rolesOf(makeUser({ roleIds: ['deleted-role'] }), roles)).toEqual([]);
  });
});

describe('permissionsOf', () => {
  it('joins the permissions of all roles, without duplicates', () => {
    // Both roles contain 'users:read'. It must appear once.
    const user = makeUser({ roleIds: ['admin', 'viewer'] });
    expect(permissionsOf(user, roles)).toEqual(adminRole.permissions);
  });

  it('returns nothing for a user without roles', () => {
    expect(permissionsOf(makeUser({ roleIds: [] }), roles)).toEqual([]);
  });
});
