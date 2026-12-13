import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '@shared/api';

/**
 * Every default is a decision. Write down why.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Data is "fresh" for 10 s: mounting another widget that needs it reads the cache, no request.
        staleTime: 10_000,
        // Unused data stays in memory 5 min, so coming back to a screen is instant.
        gcTime: 5 * 60_000,
        // Retry network/5xx errors twice, but never 4xx: asking again won't fix a bad request.
        retry: (failureCount, error) => {
          if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
          return failureCount < 2;
        },
        // Stale data is refreshed when the user comes back to the tab (try it).
        refetchOnWindowFocus: true,
      },
    },
  });
}
