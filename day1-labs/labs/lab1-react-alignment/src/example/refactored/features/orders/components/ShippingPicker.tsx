import { formatMoney } from '@shared/money';
import { SHIPPING_OPTIONS } from '../api/catalog';
import type { ShippingMethod } from '../types';

interface ShippingPickerProps {
  value: ShippingMethod;
  onChange: (method: ShippingMethod) => void;
}

/** Controlled component: the parent owns `value`. A native radio group gives keyboard support for free. */
export function ShippingPicker({ value, onChange }: ShippingPickerProps) {
  return (
    <fieldset className="field">
      <legend>Shipping</legend>
      {SHIPPING_OPTIONS.map((option) => (
        <label key={option.id} className="row" style={{ fontWeight: 400 }}>
          <input
            type="radio"
            name="shipping"
            value={option.id}
            checked={value === option.id}
            onChange={() => onChange(option.id)}
          />
          {option.label} — {option.cost.amountCents === 0 ? 'free' : formatMoney(option.cost)}
        </label>
      ))}
    </fieldset>
  );
}
