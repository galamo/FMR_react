/**
 * Proof that the compiler rejects the mistakes the "Without" page makes at runtime.
 * Each line is an error. `@ts-expect-error` fails the build if the error ever disappears.
 * Run: npm run typecheck:lab11
 */
import { readField } from './field';
import type { Account, Draft, RequestState, User } from './types';

const ada: User = { id: 'u1', name: 'Ada', role: 'admin' };

// @ts-expect-error  `message` does not exist on the idle variant
export const idleWithMessage: RequestState = { status: 'idle', message: 'Network' };

// @ts-expect-error  the error variant REQUIRES a message
export const errorWithoutMessage: RequestState = { status: 'error' };

// @ts-expect-error  'rol' is not a key of User
export const typo = readField(ada, 'rol');

// @ts-expect-error  a Draft may be missing fields: it is not an Account
export const notAnAccount: Account = {} as Draft;

// readField(ada, 'role') is typed 'admin' | 'member', not string and not any:
export const role: 'admin' | 'member' = readField(ada, 'role');
