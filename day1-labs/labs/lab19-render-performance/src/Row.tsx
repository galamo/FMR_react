import { memo, useRef } from 'react';

type RowProps = { id: string; label: string; selected: boolean; onSelect: (id: string) => void };

function RowBase({ id, label, selected, onSelect }: RowProps) {
  const renders = useRef(0);
  // eslint-disable-next-line react-hooks/refs -- render counter for the demo
  renders.current += 1;
  return (
    <li className="row" style={{ justifyContent: 'space-between' }}>
      <span>
        {label} {selected && <strong>selected</strong>}
      </span>
      <span className="row">
        {/* eslint-disable-next-line react-hooks/refs -- shown on purpose */}
        <span className="small muted">renders: {renders.current}</span>
        <button type="button" className="btn" onClick={() => onSelect(id)}>
          Select
        </button>
      </span>
    </li>
  );
}

/** ✅ memo: skips rows whose props are all the same. */
export const Row = memo(RowBase);

/** ❌ The same row without memo. */
export const PlainRow = RowBase;
