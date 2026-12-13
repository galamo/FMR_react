import { useState } from 'react';
import { tasks as initialTasks } from '@shared/data/tasks';
import type { Task, TaskPriority, TaskStatus } from '@shared/types';
import { Button } from '@shared/ui/Button';
import { logInteraction } from './renderLogStore';
import { useRenderLog } from './useRenderLog';

const COLUMNS: readonly { status: TaskStatus; title: string }[] = [
  { status: 'todo', title: 'To do' },
  { status: 'doing', title: 'Doing' },
  { status: 'done', title: 'Done' },
];
const PRIORITY_RANK: Record<TaskPriority, number> = { high: 0, medium: 1, low: 2 };

type KeyMode = 'index' | 'id';
type SortMode = 'created' | 'priority';

/**
 * Kanban board instrumented with useRenderLog. Three things to try:
 *  1. Keys: edit a title (don't save), switch "Sort by priority", compare key=index vs key=id.
 *  2. Type: toggle the editor wrapper between <section> and <div>, watch the mount number.
 *  3. Parent-driven renders: type in the filter, every row re-renders.
 */
export function TaskBoard() {
  useRenderLog('TaskBoard');
  const [tasks] = useState<readonly Task[]>(initialTasks);
  const [filter, setFilter] = useState('');
  const [keyMode, setKeyMode] = useState<KeyMode>('index');
  const [sortMode, setSortMode] = useState<SortMode>('created');
  const [focusMode, setFocusMode] = useState(false);

  // Derived during render: filtering + sorting are not state.
  const visible = tasks
    .filter((t) => t.title.toLowerCase().includes(filter.toLowerCase()))
    .toSorted((a, b) =>
      sortMode === 'priority' ? PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] : a.createdAt.localeCompare(b.createdAt),
    );

  return (
    <section className="card stack" aria-label="Task board">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h2>Task board</h2>
        <div className="row small">
          <label className="row">
            Filter
            <input
              value={filter}
              onChange={(e) => {
                logInteraction(`type in filter: "${e.target.value}"`);
                setFilter(e.target.value);
              }}
            />
          </label>
        </div>
      </div>

      <div className="row small">
        <fieldset className="row">
          <legend>Keys</legend>
          {(['index', 'id'] as const).map((mode) => (
            <label key={mode} className="row">
              <input
                type="radio"
                name="key-mode"
                checked={keyMode === mode}
                onChange={() => {
                  logInteraction(`keys = ${mode}`);
                  setKeyMode(mode);
                }}
              />
              key={mode === 'index' ? '{index}' : '{task.id}'}
            </label>
          ))}
        </fieldset>
        <fieldset className="row">
          <legend>Sort</legend>
          {(['created', 'priority'] as const).map((mode) => (
            <label key={mode} className="row">
              <input
                type="radio"
                name="sort-mode"
                checked={sortMode === mode}
                onChange={() => {
                  logInteraction(`sort by ${mode}`);
                  setSortMode(mode);
                }}
              />
              {mode}
            </label>
          ))}
        </fieldset>
        <Button
          onClick={() => {
            logInteraction(`focus mode ${focusMode ? 'off' : 'on'} (wrapper type changes)`);
            setFocusMode((f) => !f);
          }}
          aria-pressed={focusMode}
        >
          Focus mode: {focusMode ? 'on' : 'off'}
        </Button>
      </div>

      {/* Same component, different parent TYPE → React throws the old subtree away. */}
      {focusMode ? (
        <section className="callout callout-info" aria-label="Focus mode">
          <strong>Focus mode.</strong> The editor below is now inside a &lt;section&gt;.
          <QuickAddEditor />
        </section>
      ) : (
        <div>
          <QuickAddEditor />
        </div>
      )}

      <div className="grid-2" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        {COLUMNS.map((column) => {
          const columnTasks = visible.filter((t) => t.status === column.status);
          return (
            <div key={column.status} className="stack">
              <h3>
                {column.title} <span className="badge">{columnTasks.length}</span>
              </h3>
              <ul className="list-plain">
                {columnTasks.map((task, index) => (
                  <TaskRow key={keyMode === 'index' ? index : task.id} task={task} />
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** Holds a local draft of the title. Local state is tied to the row's position + key. */
function TaskRow({ task }: { task: Task }) {
  const renders = useRenderLog('TaskRow', task.id);
  const [draft, setDraft] = useState(task.title);

  return (
    <li className="card stack" style={{ padding: '0.5rem' }}>
      <label className="small muted" htmlFor={`title-${task.id}`}>
        {task.id} · {task.priority} · renders: {renders}
      </label>
      <input id={`title-${task.id}`} value={draft} onChange={(e) => setDraft(e.target.value)} />
      {draft !== task.title && <span className="badge badge-warning">unsaved: was “{task.title}”</span>}
    </li>
  );
}

let mountCounter = 0;
function nextMountNumber() {
  mountCounter += 1;
  return mountCounter;
}

function QuickAddEditor() {
  useRenderLog('QuickAddEditor');
  // The initializer runs once per mount (twice under Strict Mode in development).
  const [mountNumber] = useState(nextMountNumber);
  const [text, setText] = useState('');

  return (
    <div className="row" style={{ marginTop: '0.5rem' }}>
      <label className="row small">
        Quick add
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type, then toggle focus mode" />
      </label>
      <span className="badge">mount #{mountNumber}</span>
    </div>
  );
}
