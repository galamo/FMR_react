export type TaskItemProps = {
  id: string;
  title: string;
  done: boolean;
  onToggle: (id: string) => void;
};

/** One row. It receives one task's fields, never the whole array. */
export function TaskItem({ id, title, done, onToggle }: TaskItemProps) {
  return (
    <li className="row" style={{ justifyContent: 'space-between' }}>
      <span style={{ textDecoration: done ? 'line-through' : 'none' }}>{title}</span>
      <button type="button" className="btn" onClick={() => onToggle(id)}>
        {done ? 'Mark open' : 'Mark done'}
      </button>
    </li>
  );
}
