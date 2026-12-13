/**
 * TODO 1: one key factory + one queryOptions for the order list, used by BOTH widgets.
 *   key:      ['tenant', tenantId, 'orders']
 *   queryFn:  ({ signal }) => api.listOrders({ tenantId }, signal)
 */
import { queryOptions } from '@tanstack/react-query';
import type { TenantId } from '@shared/contracts/day2';
import type { Order } from '@shared/types';

export const orderKeys = {
  list: (tenantId: TenantId) => ['TODO', tenantId] as const,
};

export const orderQueries = {
  list: (tenantId: TenantId) =>
    queryOptions({
      queryKey: orderKeys.list(tenantId),
      queryFn: async (): Promise<Order[]> => [], // TODO
    }),
};
