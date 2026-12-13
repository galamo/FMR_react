import { useId } from 'react';
import { STATUS_FILTERS, type StatusFilter } from './orderFilters';

interface FilterBarProps {
  status: StatusFilter;
  onStatusChange: (status: StatusFilter) => void;
  /** Initial text only: the search box is UNCONTROLLED (the input keeps its own value). */
  defaultQuery: string;
  onQueryChange: (query: string) => void;
}

/**
 * Two contracts side by side:
 *  - Status is CONTROLLED: `value` comes from the owner (the URL), so Back/Forward updates it.
 *  - Search is UNCONTROLLED: `defaultValue` is read once; the DOM input owns the text while you type.
 *    Trade-off: if the URL changes from outside (Back button), the box does not follow.
 */
export function FilterBar({ status, onStatusChange, defaultQuery, onQueryChange }: FilterBarProps) {
  const id = useId();
  return (
    <div className="row" style={{ gap: '1rem', alignItems: 'end' }}>
      <label className="field" htmlFor={`${id}-status`}>
        Status
        <select id={`${id}-status`} value={status} onChange={(e) => onStatusChange(e.target.value as StatusFilter)}>
          {STATUS_FILTERS.map((s) => (
            <option key={s} value={s}>
              {s === 'all' ? 'All statuses' : s}
            </option>
          ))}
        </select>
      </label>
      <label className="field" htmlFor={`${id}-q`}>
        Search customer or order id
        <input id={`${id}-q`} type="search" defaultValue={defaultQuery} onChange={(e) => onQueryChange(e.target.value)} />
      </label>
    </div>
  );
}
