import { useState, type ReactNode } from 'react';

/**
 * One column for one key K of the row type T. `render` receives exactly T[K].
 */
export interface ColumnFor<T, K extends keyof T> {
  key: K;
  header: string;
  render?: (value: T[K], row: T) => ReactNode;
  sortable?: boolean;
  align?: 'start' | 'end';
}

/**
 * A column for ANY key of T, as a union:
 *   Column<Order> = ColumnFor<Order,'id'> | ColumnFor<Order,'status'> | …
 * So `{ key: 'status', render: (value) => … }` gets `value: OrderStatus`,
 * and `{ key: 'nope' }` is a compile error.
 */
export type Column<T> = { [K in keyof T]-?: ColumnFor<T, K> }[keyof T];

interface DataTableProps<T> {
  caption: string;
  rows: readonly T[];
  columns: readonly Column<T>[];
  getRowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  emptyMessage?: ReactNode;
}

type SortState<T> = { key: keyof T; direction: 'asc' | 'desc' } | null;

/**
 * Generic, fully typed table: T is inferred from `rows`, and `columns` is
 * checked against it.
 */
export function DataTable<T>({ caption, rows, columns, getRowKey, onRowClick, emptyMessage = 'No rows.' }: DataTableProps<T>) {
  const [sort, setSort] = useState<SortState<T>>(null);

  // Derived during render.
  const sortedRows = sort
    ? rows.toSorted((a, b) => compareValues(a[sort.key], b[sort.key]) * (sort.direction === 'asc' ? 1 : -1))
    : rows;

  function toggleSort(key: keyof T) {
    setSort((current) =>
      current?.key === key ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' } : { key, direction: 'asc' },
    );
  }

  return (
    <table>
      <caption>{caption}</caption>
      <thead>
        <tr>
          {columns.map((column) => {
            const isSorted = sort?.key === column.key;
            return (
              <th
                key={String(column.key)}
                scope="col"
                className={column.align === 'end' ? 'num' : undefined}
                aria-sort={isSorted ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined}
              >
                {column.sortable ? (
                  <button type="button" className="btn btn-ghost" onClick={() => toggleSort(column.key)}>
                    {column.header} {isSorted ? (sort.direction === 'asc' ? '▲' : '▼') : '↕'}
                  </button>
                ) : (
                  column.header
                )}
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {sortedRows.length === 0 && (
          <tr>
            <td colSpan={columns.length} className="muted">
              {emptyMessage}
            </td>
          </tr>
        )}
        {sortedRows.map((row) => (
          <tr
            key={getRowKey(row)}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            style={onRowClick ? { cursor: 'pointer' } : undefined}
          >
            {columns.map((column) => (
              <td key={String(column.key)} className={column.align === 'end' ? 'num' : undefined}>
                {renderCell(column, row)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/**
 * Inside the generic component TypeScript can't prove that `column.render`
 * and `row[column.key]` belong to the same K. This helper re-introduces K so
 * the call is checked: value is T[K], render expects T[K].
 */
function renderCell<T, K extends keyof T>(column: ColumnFor<T, K>, row: T): ReactNode {
  const value = row[column.key];
  return column.render ? column.render(value, row) : formatDefault(value);
}

function formatDefault(value: unknown): string {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function compareValues(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b));
}
