/**
 * Selection: several values that change TOGETHER (which ids, how many, "all selected?").
 * One reducer owns them, so they cannot drift apart. Counts are derived from the Set.
 */
export type Selection = ReadonlySet<string>;

export type SelectionAction =
  | { type: 'toggle'; id: string }
  | { type: 'selectAll'; ids: readonly string[] }
  | { type: 'clear' }
  /** Drop every id that is no longer visible (dispatched by the filter's event handler). */
  | { type: 'prune'; visibleIds: readonly string[] };

export const emptySelection: Selection = new Set();

export function selectionReducer(state: Selection, action: SelectionAction): Selection {
  switch (action.type) {
    case 'toggle': {
      const next = new Set(state);
      if (next.has(action.id)) next.delete(action.id);
      else next.add(action.id);
      return next;
    }
    case 'selectAll':
      return new Set(action.ids);
    case 'clear':
      return state.size === 0 ? state : emptySelection;
    case 'prune': {
      const visible = new Set(action.visibleIds);
      const next = new Set([...state].filter((id) => visible.has(id)));
      return next.size === state.size ? state : next;
    }
  }
}
