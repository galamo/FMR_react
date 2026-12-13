import { queryOptions } from '@tanstack/react-query';
import { api } from '@shared/api';
import type { TenantId } from '@shared/contracts/day2';
import type { ProductCategory } from '@shared/types';

export type CategoryFilter = ProductCategory | 'all';

/**
 * One key factory, used by every reader AND every writer. Keys go from general to specific,
 * tenant first, so `invalidateQueries({ queryKey: productKeys.all('acme') })` hits every
 * Acme product list and `removeQueries({ queryKey: ['tenant', 'acme'] })` clears the tenant.
 */
export const productKeys = {
  all: (tenantId: TenantId) => ['tenant', tenantId, 'products'] as const,
  list: (tenantId: TenantId, category: CategoryFilter) => [...productKeys.all(tenantId), { category }] as const,
};

export const productQueries = {
  list: (tenantId: TenantId, category: CategoryFilter = 'all') =>
    queryOptions({
      queryKey: productKeys.list(tenantId, category),
      // The signal lets TanStack Query cancel the HTTP request when nobody needs it any more.
      queryFn: ({ signal }) => api.listProducts({ tenantId, category: category === 'all' ? undefined : category }, signal),
      staleTime: 30_000,
    }),
};
