import type { Role, RoleDraft, User, UserDraft } from './types';

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(`/api/${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (response.status === 204) return undefined as T;

  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data;
}

export const listUsers = () => request<User[]>('users');
export const listRoles = () => request<Role[]>('roles');
export const createUser = (draft: UserDraft) => request<User>('users', 'POST', draft);
export const updateUser = (id: string, draft: UserDraft) => request<User>(`users/${id}`, 'PUT', draft);
export const removeUser = (id: string) => request<void>(`users/${id}`, 'DELETE');
export const createRole = (draft: RoleDraft) => request<Role>('roles', 'POST', draft);
