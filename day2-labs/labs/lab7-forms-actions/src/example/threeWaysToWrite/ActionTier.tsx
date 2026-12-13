import { useActionState } from 'react';
import { api } from '@shared/api';
import { CUSTOMER_TIERS } from '@shared/contracts/day2';
import type { Customer, CustomerTier } from '@shared/types';
import { SubmitButton } from '../SubmitButton';

/** Way 2 · a client Action: React owns pending + result; the field is uncontrolled. */
export function ActionTier({ customer }: { customer: Customer }) {
  const [message, formAction] = useActionState(async (_prev: string | null, formData: FormData) => {
    const tier = String(formData.get('tier')) as CustomerTier;
    try {
      const saved = await api.updateCustomer(customer.id, { name: customer.name, email: customer.email, tier });
      return `Saved: ${saved.tier}`;
    } catch (error) {
      return error instanceof Error ? error.message : 'Failed';
    }
  }, null);

  return (
    <form action={formAction} className="stack">
      <label className="field">
        Tier
        <select name="tier" defaultValue={customer.tier}>
          {CUSTOMER_TIERS.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <SubmitButton>Save tier</SubmitButton>
      {message && <p className="small">{message}</p>}
    </form>
  );
}
