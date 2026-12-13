/**
 * TODO 3: give SearchField a `ref` prop (React 19: a normal prop, no forwardRef) and expose ONLY
 *   export interface SearchFieldHandle { focus(): void; clear(): void }
 * with useImperativeHandle. clear() empties the input AND calls onSearch('').
 * Do not expose the <input> itself: consumers would start depending on it.
 */
import { useId } from 'react';

export interface SearchFieldProps {
  label: string;
  onSearch: (query: string) => void;
  placeholder?: string;
}

export function SearchField({ label, onSearch, placeholder }: SearchFieldProps) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} type="search" placeholder={placeholder} onChange={(e) => onSearch(e.target.value)} />
    </div>
  );
}
