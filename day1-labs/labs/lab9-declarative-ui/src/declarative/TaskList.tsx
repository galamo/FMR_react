import { TaskItem } from './TaskItem';
import type { Task } from './types';

type TaskListProps = {
  tasks: readonly Task[];
  onToggle: (id: string) => void;
};

export function TaskList({ tasks, onToggle }: TaskListProps) {
  return (
    <ul className="list-plain">
      {tasks.map((task) => (
        <TaskItem key={task.id} id={task.id} title={task.title} done={task.done} onToggle={onToggle} />
      ))}
    </ul>
  );
}
