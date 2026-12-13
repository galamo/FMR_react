/**
 * TODO 1: put the tenant FIRST in the key: ['tenant', tenantId, 'orders'].
 * TODO 2: choose staleTime and gcTime for this list, and explain the choice in one comment.
 * TODO 4: pass the `signal` to the API so a tenant switch cancels the old request.
 */
import { queryOptions } from '@tanstack/react-query';
import { api } from '@shared/api';
import type { TenantId } from '@shared/contracts/day2';

export const tenantOrderQueries = {
  list: (tenantId: TenantId) =>
    queryOptions({
      queryKey: ['orders'],
      queryFn: () => api.listOrders({ tenantId }),
    }),
};
