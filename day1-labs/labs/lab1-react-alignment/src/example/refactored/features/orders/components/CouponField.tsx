import { useState, type FormEvent } from 'react';
import { Button } from '@shared/ui/Button';
import { Field } from '@shared/ui/Field';
import { findCoupon } from '../api/catalog';
import type { Coupon } from '../types';

interface CouponFieldProps {
  applied: Coupon | null;
  onApply: (coupon: Coupon) => void;
  onRemove: () => void;
}

/**
 * Owns only what nobody else needs: the text being typed and the error message.
 * The *applied* coupon belongs to the parent, because pricing depends on it.
 */
export function CouponField({ applied, onApply, onRemove }: CouponFieldProps) {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const coupon = findCoupon(draft);
    if (!coupon) {
      setError(`"${draft}" is not a valid coupon`);
      return;
    }
    setError(null);
    setDraft('');
    onApply(coupon);
  }

  if (applied) {
    return (
      <p className="row">
        <span className="badge badge-success">
          {applied.code} · {Math.round(applied.percentOff * 100)}% off
        </span>
        <Button variant="ghost" onClick={onRemove}>
          Remove coupon
        </Button>
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="row" style={{ alignItems: 'flex-end' }}>
      <Field label="Coupon code" hint="Try SAVE10 or VIP20" error={error}>
        {(control) => <input {...control} value={draft} onChange={(e) => setDraft(e.target.value)} />}
      </Field>
      <Button type="submit" disabled={draft.trim() === ''}>
        Apply
      </Button>
    </form>
  );
}
