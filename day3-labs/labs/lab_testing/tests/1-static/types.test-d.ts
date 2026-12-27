/**
 * Static tests: TypeScript checks this file. Nothing here ever runs.
 *
 *   npm run static:lab_testing
 *
 * `@ts-expect-error` says "the next line must be a type error".
 * If the line becomes valid, tsc reports an error here, so the test fails.
 */
import { expectTypeOf } from 'vitest';
import type { Permission, Role, User, UserDraft } from '../../src/app/types';
import { createUser, listUsers } from '../../src/app/usersApi';

// 1. The union is built from the PERMISSIONS array.
expectTypeOf<Permission>().toEqualTypeOf<'users:read' | 'users:write' | 'roles:write'>();

// 2. A typo in a permission does not compile.
export const wrongRole: Role = {
  id: 'r1',
  name: 'Support',
  // @ts-expect-error 'users:raed' is not a Permission
  permissions: ['users:raed'],
};

// 3. A draft has no id: the server creates it.
expectTypeOf<UserDraft>().not.toHaveProperty('id');

// 4. The API functions return the right types.
expectTypeOf(listUsers).returns.resolves.toEqualTypeOf<User[]>();

// 5. Forgetting a field does not compile.
// @ts-expect-error roleIds is missing
export const missingRoles = () => createUser({ name: 'Ada', email: 'ada@shopops.dev' });
