/**
 * Exercise 2, part A: a generic Select.
 *
 * It works at runtime, but `any` everywhere means TypeScript can't help the
 * caller: `onChange` receives `any`, `getLabel` can return anything, and
 * `value` can be an item of a different type.
 *
 * Make it generic: Select<T>, where T is inferred from `items`, and every
 * callback is typed with T. Rule: no `any`, no `as` (npm run lint:lab3 enforces it).
 */
import { useId } from 'react';

export interface SelectProps {
  label: string;
  items: readonly any[];
  value: any | null;
  getKey: (item: any) => string;
  getLabel: (item: any) => string;
  onChange: (item: any) => void;
  placeholder?: string;
}

export function Select({ label, items, value, getKey, getLabel, onChange, placeholder = 'Choose…' }: SelectProps) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        value={value ? getKey(value) : ''}
        onChange={(e) => {
          const item = items.find((i) => getKey(i) === e.target.value);
          if (item) onChange(item);
        }}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {items.map((item) => (
          <option key={getKey(item)} value={getKey(item)}>
            {getLabel(item)}
          </option>
        ))}
      </select>
    </div>
  );
}
