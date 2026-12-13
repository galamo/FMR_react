import { useState } from 'react';

/**
 * One API, two modes:
 *  - controlled:   the parent passes `value` (+ onChange) and owns the state
 *  - uncontrolled: the component owns it, starting from `defaultValue`
 * The mode is fixed by the first render, like a native <input>.
 */
export function useControllableState<T>(value: T | undefined, defaultValue: T, onChange?: (next: T) => void) {
  const [isControlled] = useState(value !== undefined);
  const [internal, setInternal] = useState(defaultValue);
  const current = isControlled ? (value as T) : internal;

  function set(next: T) {
    if (!isControlled) setInternal(next);
    onChange?.(next);
  }
  return [current, set] as const;
}
