/**
 * Part 1 · Pure functions. The easiest tests: data in, data out. No React, no mocks.
 *
 *   describe  groups tests
 *   it        is one test: its name says what must be true
 *   expect    checks a value. If the check fails, the test fails
 */
import { describe, expect, it } from 'vitest';
import type { RoleDraft, UserDraft } from '../../src/app/types';
import { validateRole, validateUser } from '../../src/app/validation';
import { roles } from '../support/testData';

const validUser: UserDraft = { name: 'Dan', email: 'dan@shopops.dev', roleIds: ['viewer'] };
const validRole: RoleDraft = { name: 'Support', permissions: ['users:read'] };

describe('validateUser', () => {
  it('returns no errors for a valid user', () => {
    // Arrange: prepare the data
    const draft = validUser;
    // Act: call the function
    const errors = validateUser(draft);
    // Assert: check the result
    expect(errors).toEqual({});
  });

  it('asks for a name with at least 2 characters', () => {
    expect(validateUser({ ...validUser, name: ' D ' })).toEqual({ name: 'Enter at least 2 characters' });
  });

  // it.each runs the same test with different data.
  it.each(['', 'dan', 'dan@', '@shopops.dev', 'dan@shopops', 'dan cohen@shopops.dev'])('rejects the email "%s"', (email) => {
    expect(validateUser({ ...validUser, email })).toEqual({ email: 'Enter a valid email' });
  });

  it('asks for at least one role', () => {
    expect(validateUser({ ...validUser, roleIds: [] })).toEqual({ roleIds: 'Choose at least one role' });
  });

  it('reports every problem at once', () => {
    expect(Object.keys(validateUser({ name: '', email: '', roleIds: [] }))).toEqual(['name', 'email', 'roleIds']);
  });
});

describe('validateRole', () => {
  it('returns no errors for a valid role', () => {
    expect(validateRole(validRole, roles)).toEqual({});
  });

  it('asks for a name', () => {
    expect(validateRole({ ...validRole, name: '  ' }, roles)).toEqual({ name: 'Enter a role name' });
  });

  it('rejects a name that exists, also with other upper and lower case', () => {
    expect(validateRole({ ...validRole, name: 'ADMIN' }, roles)).toEqual({ name: 'This role already exists' });
  });

  it('asks for at least one permission', () => {
    expect(validateRole({ ...validRole, permissions: [] }, roles)).toEqual({
      permissions: 'Choose at least one permission',
    });
  });
});
