/**
 * TODO (step 3): implement the reducer. Counts and "all selected?" are DERIVED from the Set:
 * don't store them.
 */
export type Selection = ReadonlySet<string>;

export type SelectionAction =
  | { type: 'toggle'; id: string }
  | { type: 'selectAll'; ids: readonly string[] }
  | { type: 'clear' }
  | { type: 'prune'; visibleIds: readonly string[] };

export const emptySelection: Selection = new Set();

export function selectionReducer(state: Selection, _action: SelectionAction): Selection {
  return state; // TODO
}
