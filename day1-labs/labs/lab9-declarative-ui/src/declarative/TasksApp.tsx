import { useState, type FormEvent } from 'react';
import { TaskList } from './TaskList';
import { INITIAL_TASKS, type Task } from './types';

/**
 * ✅ Declarative: describe WHAT the screen looks like for the current state.
 * App owns `tasks`, `showList` and the draft title. Every change is a state update;
 * React works out which DOM nodes to touch.
 */
export function TasksApp() {
  const [tasks, setTasks] = useState<Task[]>(() => INITIAL_TASKS.map((t) => ({ ...t })));
  const [showList, setShowList] = useState(true);
  const [title, setTitle] = useState('');

  const add = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    setTasks((prev) => [...prev, { id: crypto.randomUUID(), title: trimmed, done: false }]);
    setTitle('');
  };

  const toggle = (id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  // Derived during render: always in sync, nothing to "remember" to update.
  const openCount = tasks.filter((t) => !t.done).length;

  return (
    <section className="card stack" aria-label="Tasks">
      <h2>Tasks</h2>
      <form className="row" onSubmit={add}>
        <label className="field" style={{ flex: 1 }}>
          New task
          <input value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <button type="submit" className="btn btn-primary" style={{ alignSelf: 'end' }}>
          Add
        </button>
      </form>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <button type="button" className="btn" onClick={() => setShowList((s) => !s)}>
          {showList ? 'Hide list' : 'Show list'}
        </button>
        <span>
          Open tasks: <span className="count">{openCount}</span>
        </span>
      </div>
      {showList && (tasks.length > 0 ? <TaskList tasks={tasks} onToggle={toggle} /> : <p className="muted">No tasks yet.</p>)}
    </section>
  );
}
