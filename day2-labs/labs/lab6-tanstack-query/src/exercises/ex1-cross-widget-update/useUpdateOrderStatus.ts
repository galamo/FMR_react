/**
 * TODO 3: an optimistic mutation.
 *   onMutate  → cancelQueries, snapshot the list, setQueryData with the new status, return { previous }
 *   onError   → setQueryData(previous)  (rollback)
 *   onSettled → invalidateQueries (refetch the truth once)
 */
import { useMutation } from '@tanstack/react-query';
import { api } from '@shared/api';
import type { TenantId } from '@shared/contracts/day2';
import type { OrderStatus } from '@shared/types';

export interface UpdateOrderStatusVariables {
  orderId: string;
  status: OrderStatus;
}

export function useUpdateOrderStatus(tenantId: TenantId) {
  return useMutation({
    mutationFn: ({ orderId, status }: UpdateOrderStatusVariables) => api.updateOrderStatus(tenantId, orderId, status),
  });
}
