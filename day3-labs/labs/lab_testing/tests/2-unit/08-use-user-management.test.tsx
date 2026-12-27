/**
 * Part 8 · A custom hook. A hook runs only inside a component, so renderHook makes a small one.
 *
 *   vi.mock    replaces a whole module: here every function of usersApi becomes a fake
 *   act        runs an update and waits until React has finished it
 *   waitFor    tries the check again until it passes
 */
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as api from '../../src/app/usersApi';
import { useUserManagement } from '../../src/app/useUserManagement';
import { adminRole, makeUser, viewerRole } from '../support/testData';

vi.mock('../../src/app/usersApi');
const mocked = vi.mocked(api); // the same functions, with the mock methods in their types

const ada = makeUser({ id: 'u1', name: 'Ada' });
const ben = makeUser({ id: 'u2', name: 'Ben' });

beforeEach(() => {
  vi.resetAllMocks();
  mocked.listUsers.mockResolvedValue([ada, ben]);
  mocked.listRoles.mockResolvedValue([adminRole]);
});

async function renderReadyHook() {
  const { result } = renderHook(() => useUserManagement());
  await waitFor(() => expect(result.current.status).toBe('ready'));
  return result;
}

describe('useUserManagement', () => {
  it('starts with "loading" and then has the data', async () => {
    const { result } = renderHook(() => useUserManagement());
    expect(result.current.status).toBe('loading');
    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(result.current.users).toEqual([ada, ben]);
    expect(result.current.roles).toEqual([adminRole]);
  });

  it('reports an error, and retry loads again', async () => {
    mocked.listUsers.mockRejectedValueOnce(new Error('offline')); // only the first call fails
    const { result } = renderHook(() => useUserManagement());
    await waitFor(() => expect(result.current.status).toBe('error'));

    act(() => result.current.retry());
    expect(result.current.status).toBe('loading');
    await waitFor(() => expect(result.current.status).toBe('ready'));
  });

  it('adds a created user to the end of the list', async () => {
    const dan = makeUser({ id: 'u3', name: 'Dan' });
    mocked.createUser.mockResolvedValue(dan);
    const result = await renderReadyHook();
    await act(() => result.current.createUser(dan));
    expect(result.current.users).toEqual([ada, ben, dan]);
  });

  it('replaces only the updated user', async () => {
    const newBen = { ...ben, name: 'Benjamin' };
    mocked.updateUser.mockResolvedValue(newBen);
    const result = await renderReadyHook();
    await act(() => result.current.updateUser('u2', newBen));
    expect(result.current.users).toEqual([ada, newBen]);
  });

  it('takes a removed user out of the list', async () => {
    const result = await renderReadyHook();
    await act(() => result.current.removeUser('u1'));
    expect(mocked.removeUser).toHaveBeenCalledWith('u1');
    expect(result.current.users).toEqual([ben]);
  });

  it('keeps the user when the server refuses to remove them', async () => {
    mocked.removeUser.mockRejectedValue(new Error('no'));
    const result = await renderReadyHook();
    await expect(result.current.removeUser('u1')).rejects.toThrow('no');
    expect(result.current.users).toEqual([ada, ben]);
  });

  it('adds a created role', async () => {
    mocked.createRole.mockResolvedValue(viewerRole);
    const result = await renderReadyHook();
    await act(() => result.current.createRole(viewerRole));
    expect(result.current.roles).toEqual([adminRole, viewerRole]);
  });

  // After unmount, an answer that arrives late must be ignored: a success and a failure.
  it.each([
    { answer: 'success', settle: () => Promise.resolve([ada]) },
    { answer: 'failure', settle: () => Promise.reject(new Error('late')) },
  ])('ignores a late $answer after unmount', async ({ settle }) => {
    mocked.listUsers.mockImplementation(settle);
    const { result, unmount } = renderHook(() => useUserManagement());
    unmount();
    await act(async () => {}); // let the promise finish
    expect(result.current.status).toBe('loading');
  });
});
