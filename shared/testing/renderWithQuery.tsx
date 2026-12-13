import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, type RenderOptions } from '@testing-library/react';
import type { ReactElement } from 'react';

/**
 * A fresh QueryClient for one test: no retries (a failure shows at once) and no garbage-collection
 * timers left running after the test (gcTime: Infinity).
 */
export function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false },
    },
  });
}

/** render() inside a QueryClientProvider. Returns the client too, so tests can inspect the cache. */
export function renderWithQuery(ui: ReactElement, client: QueryClient = createTestQueryClient(), options?: RenderOptions) {
  const result = render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>, options);
  return { ...result, client };
}
