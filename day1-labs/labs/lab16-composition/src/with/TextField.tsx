import type { Ref } from 'react';

/** ✅ React 19: `ref` is a normal prop. No forwardRef. */
export function TextField({ label, ref }: { label: string; ref?: Ref<HTMLInputElement> }) {
  return (
    <label className="field">
      {label}
      <input ref={ref} />
    </label>
  );
}
