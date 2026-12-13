import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '@shared/api';
import { CUSTOMER_TIERS } from '@shared/contracts/day2';
import type { Customer, CustomerTier } from '@shared/types';

/** Way 3 · a TanStack Query mutation: the CACHE owns the customer; every reader of the key updates. */
function MutationTierForm({ customerId }: { customerId: string }) {
  const queryClient = useQueryClient();
  const customer = useQuery({ queryKey: ['customer', customerId], queryFn: ({ signal }) => api.getCustomer(customerId, signal) });
  const save = useMutation({
    mutationFn: (next: Customer) => api.updateCustomer(next.id, { name: next.name, email: next.email, tier: next.tier }),
    onSuccess: (saved) => queryClient.setQueryData(['customer', customerId], saved), // the server's answer becomes the cache
  });

  if (!customer.data) return <p className="muted">Loading…</p>;
  const current = customer.data;
  return (
    <div className="stack">
      <label className="field">
        Tier
        <select
          value={save.isPending ? save.variables.tier : current.tier}
          onChange={(e) => save.mutate({ ...current, tier: e.target.value as CustomerTier })}
          disabled={save.isPending}
        >
          {CUSTOMER_TIERS.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <p className="small">
        {save.isPending ? 'Saving…' : save.isError ? save.error.message : `In the cache: ${current.tier}`}
      </p>
    </div>
  );
}

export function MutationTier({ customerId }: { customerId: string }) {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <MutationTierForm customerId={customerId} />
    </QueryClientProvider>
  );
}
