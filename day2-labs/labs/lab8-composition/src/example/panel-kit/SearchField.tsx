import { useId, useImperativeHandle, useRef, useState, type Ref } from 'react';

/** The ONLY things a parent can do imperatively. Not the <input>: we can change it freely. */
export interface SearchFieldHandle {
  focus(): void;
  clear(): void;
}

export interface SearchFieldProps {
  label: string;
  onSearch: (query: string) => void;
  defaultValue?: string;
  placeholder?: string;
  /** React 19: ref is a normal prop, no forwardRef. */
  ref?: Ref<SearchFieldHandle>;
}

export function SearchField({ label, onSearch, defaultValue = '', placeholder, ref }: SearchFieldProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [narrow, setNarrow] = useState(false);

  useImperativeHandle(ref, () => ({
    focus: () => inputRef.current?.focus(),
    clear: () => {
      if (inputRef.current) inputRef.current.value = '';
      onSearch('');
    },
  }));

  /**
   * A callback ref with a CLEANUP (React 19): React calls it with the node on mount and runs the
   * returned function on unmount. Perfect for observers: no useEffect, no stored node.
   */
  function observeWidth(node: HTMLDivElement) {
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => setNarrow((entry?.contentRect.width ?? 999) < 260));
    observer.observe(node);
    return () => observer.disconnect();
  }

  return (
    <div ref={observeWidth} className="pk-search">
      <label htmlFor={id} className={narrow ? 'sr-only' : undefined}>
        {label}
      </label>
      <input
        ref={inputRef}
        id={id}
        type="search"
        defaultValue={defaultValue}
        placeholder={narrow ? label : placeholder}
        onChange={(e) => onSearch(e.target.value)}
      />
    </div>
  );
}
