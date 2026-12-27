import type { Role, RoleDraft, UserDraft } from './types';

/** One optional message for each field. An empty object means "valid". */
export type Errors<T> = Partial<Record<keyof T, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateUser(draft: UserDraft): Errors<UserDraft> {
  const errors: Errors<UserDraft> = {};
  if (draft.name.trim().length < 2) errors.name = 'Enter at least 2 characters';
  if (!EMAIL.test(draft.email)) errors.email = 'Enter a valid email';
  if (draft.roleIds.length === 0) errors.roleIds = 'Choose at least one role';
  return errors;
}

export function validateRole(draft: RoleDraft, existing: readonly Role[]): Errors<RoleDraft> {
  const errors: Errors<RoleDraft> = {};
  const name = draft.name.trim().toLowerCase();
  if (name === '') errors.name = 'Enter a role name';
  else if (existing.some((role) => role.name.toLowerCase() === name)) errors.name = 'This role already exists';
  if (draft.permissions.length === 0) errors.permissions = 'Choose at least one permission';
  return errors;
}
