import type { ComponentPropsWithRef } from 'react';

type Variant = 'primary' | 'danger' | 'ghost';

/**
 * Extend the native element's props instead of re-declaring them:
 * every <button> attribute (onClick, disabled, aria-*, form…) is accepted and
 * typed, and we only add what is ours.
 *
 * - `Omit<…, 'type'>` then re-add `type` with a safer default.
 * - React 19: `ref` is a normal prop for function components (no forwardRef).
 */
export type ButtonProps = Omit<ComponentPropsWithRef<'button'>, 'type'> & {
  variant?: Variant;
  type?: 'button' | 'submit' | 'reset';
  /** Shows a busy state and prevents double submits. */
  loading?: boolean;
};

export function Button({ variant = 'primary', type = 'button', loading = false, disabled, children, className, ref, ...rest }: ButtonProps) {
  return (
    <button
      ref={ref}
      type={type}
      className={['btn', `btn-${variant}`, className].filter(Boolean).join(' ')}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? '…' : children}
    </button>
  );
}
