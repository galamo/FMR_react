/**
 * Part 7 · Code that calls the network. A unit test never sends a real request:
 * vi.spyOn replaces fetch, and we check what the code sent and what it did with the answer.
 */
import { describe, expect, it, vi } from 'vitest';
import { createRole, createUser, listRoles, listUsers, removeUser, updateUser } from '../../src/app/usersApi';
import { adminRole, makeUser } from '../support/testData';

const ada = makeUser();
const { id: _id, ...draft } = ada;

function fakeFetch(status: number, body?: unknown) {
  const response = new Response(body === undefined ? null : JSON.stringify(body), { status });
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue(response);
}

describe('usersApi', () => {
  it('listUsers returns the users from the response', async () => {
    const fetch = fakeFetch(200, [ada]);
    await expect(listUsers()).resolves.toEqual([ada]);
    expect(fetch).toHaveBeenCalledWith('/api/users', expect.objectContaining({ method: 'GET' }));
  });

  // One table instead of five tests that look the same.
  it.each([
    { name: 'listRoles', call: () => listRoles(), method: 'GET', url: '/api/roles', sent: undefined },
    { name: 'createUser', call: () => createUser(draft), method: 'POST', url: '/api/users', sent: draft },
    { name: 'updateUser', call: () => updateUser('u1', draft), method: 'PUT', url: '/api/users/u1', sent: draft },
    { name: 'createRole', call: () => createRole(adminRole), method: 'POST', url: '/api/roles', sent: adminRole },
  ])('$name sends $method $url', async ({ call, method, url, sent }) => {
    const fetch = fakeFetch(200, {});
    await call();
    const body = sent && JSON.stringify(sent);
    expect(fetch).toHaveBeenCalledExactlyOnceWith(url, expect.objectContaining({ method, body }));
  });

  it('removeUser accepts an empty 204 response', async () => {
    const fetch = fakeFetch(204);
    await expect(removeUser('u1')).resolves.toBeUndefined();
    expect(fetch).toHaveBeenCalledWith('/api/users/u1', expect.objectContaining({ method: 'DELETE' }));
  });

  it('throws an Error with the message of the server', async () => {
    fakeFetch(409, { message: 'This email is already in use' });
    await expect(createUser(draft)).rejects.toThrow('This email is already in use');
  });
});
