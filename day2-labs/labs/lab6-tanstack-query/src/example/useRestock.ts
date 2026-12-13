import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@shared/api';
import type { TenantId } from '@shared/contracts/day2';
import type { Product } from '@shared/types';
import { productKeys } from './queries/products';

interface RestockVariables {
  sku: string;
  quantity: number;
}

/**
 * Optimistic restock. The cache stays the ONLY owner of product data:
 *   onMutate  → stop in-flight refetches, snapshot every product list, write the new stock now
 *   onError   → put the snapshot back (rollback)
 *   onSettled → invalidate, so the server's real numbers replace our guess
 */
export function useRestock(tenantId: TenantId) {
  const queryClient = useQueryClient();
  const listsKey = productKeys.all(tenantId);

  return useMutation({
    mutationFn: ({ sku, quantity }: RestockVariables) => api.restockProduct(tenantId, sku, quantity),
    onMutate: async ({ sku, quantity }) => {
      await queryClient.cancelQueries({ queryKey: listsKey });
      const snapshot = queryClient.getQueriesData<Product[]>({ queryKey: listsKey });
      queryClient.setQueriesData<Product[]>({ queryKey: listsKey }, (old) =>
        old?.map((p) => (p.sku === sku ? { ...p, stock: p.stock + quantity } : p)),
      );
      return { snapshot };
    },
    onError: (_error, _variables, context) => {
      context?.snapshot.forEach(([key, data]) => queryClient.setQueryData(key, data));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: listsKey }),
  });
}
