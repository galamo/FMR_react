import { useState, type FormEvent } from 'react';
import { api } from '@shared/api';
import { CUSTOMER_TIERS } from '@shared/contracts/day2';
import type { Customer, CustomerTier } from '@shared/types';

/** Way 1 · local state + onSubmit: you own everything (value, pending, error, the request). */
export function LocalStateTier({ customer }: { customer: Customer }) {
  const [tier, setTier] = useState<CustomerTier>(customer.tier);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsSaving(true);
    setMessage(null);
    try {
      const saved = await api.updateCustomer(customer.id, { name: customer.name, email: customer.email, tier });
      setMessage(`Saved: ${saved.tier}`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Failed');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="stack">
      <label className="field">
        Tier
        <select value={tier} onChange={(e) => setTier(e.target.value as CustomerTier)}>
          {CUSTOMER_TIERS.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <button type="submit" className="btn btn-primary" disabled={isSaving}>
        {isSaving ? 'Saving…' : 'Save tier'}
      </button>
      {message && <p className="small">{message}</p>}
    </form>
  );
}
