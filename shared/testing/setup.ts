import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { resetApi } from '@shared/api';
import { resetDb } from '../../api/db';
import { cancelPendingRequests, inProcessFetch } from '../../api/inProcessFetch';

// Shared by every day's Vitest config (setupFiles). Tests call the same API routes as `npm run api`, in-process: no server or port needed,
// and the response delay is a setTimeout that vi.useFakeTimers() controls.
globalThis.fetch = inProcessFetch;

afterEach(() => {
  cleanup();
  resetApi();
  cancelPendingRequests(); // a request still "on the wire" from this test must not write into the next one
  resetDb(); // Day 2 writes change the in-memory data: every test starts from the seed
  vi.useRealTimers();
  vi.restoreAllMocks();
});
