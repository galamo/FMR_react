import type { ReactNode, Ref } from 'react';
import { Heartbeat } from '@shared/ui/perf';

interface SearchHeaderProps {
  value: string;
  onChange: (value: string) => void;
  onKeyDown: () => void;
  lagRef: Ref<HTMLSpanElement>;
  extra?: ReactNode;
}

export function SearchHeader({ value, onChange, onKeyDown, lagRef, extra }: SearchHeaderProps) {
  return (
    <div className="stack">
      <label className="field">
        Search 5,000 products
        <input
          type="search"
          value={value}
          onKeyDown={onKeyDown}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Type fast: wireless pro…"
          autoComplete="off"
        />
      </label>
      <div className="row small" style={{ gap: '1.25rem' }}>
        <span>
          keystroke → screen: <span ref={lagRef}>–</span>
        </span>
        <Heartbeat />
        {extra}
      </div>
    </div>
  );
}
