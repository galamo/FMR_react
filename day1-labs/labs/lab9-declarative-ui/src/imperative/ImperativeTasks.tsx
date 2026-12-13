import { useEffect, useRef } from 'react';
import { INITIAL_TASKS, type Task } from '../declarative/types';

/**
 * ❌ Imperative: the same screen, written the jQuery way.
 * React only gives us an empty <div>. Everything inside is built and updated by hand with
 * DOM calls. Every event handler must remember EVERY place on screen that depends on the data.
 *
 * The bug on purpose: `toggle` updates the row but forgets the "Open tasks" counter.
 * Nobody would notice in review: each handler looks correct on its own.
 */
export function ImperativeTasks() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const tasks: Task[] = INITIAL_TASKS.map((t) => ({ ...t }));
    let showList = true;

    // ---- build the DOM by hand ----
    host.innerHTML = `
      <section class="card stack" aria-label="Tasks (imperative)">
        <h2>Tasks</h2>
        <form class="row">
          <label class="field" style="flex:1">New task <input name="title" /></label>
          <button type="submit" class="btn btn-primary" style="align-self:end">Add</button>
        </form>
        <div class="row" style="justify-content:space-between">
          <button type="button" class="btn" data-role="toggle-list">Hide list</button>
          <span>Open tasks: <span class="count" data-role="open-count"></span></span>
        </div>
        <ul class="list-plain" data-role="list"></ul>
        <p class="muted" data-role="empty" hidden>No tasks yet.</p>
      </section>`;

    const form = host.querySelector('form')!;
    const input = host.querySelector<HTMLInputElement>('input[name="title"]')!;
    const list = host.querySelector<HTMLUListElement>('[data-role="list"]')!;
    const empty = host.querySelector<HTMLParagraphElement>('[data-role="empty"]')!;
    const openCount = host.querySelector<HTMLSpanElement>('[data-role="open-count"]')!;
    const toggleList = host.querySelector<HTMLButtonElement>('[data-role="toggle-list"]')!;

    const renderRow = (task: Task) => {
      const li = document.createElement('li');
      li.className = 'row';
      li.style.justifyContent = 'space-between';
      const span = document.createElement('span');
      span.textContent = task.title;
      span.style.textDecoration = task.done ? 'line-through' : 'none';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn';
      button.textContent = task.done ? 'Mark open' : 'Mark done';
      button.addEventListener('click', () => {
        task.done = !task.done;
        span.style.textDecoration = task.done ? 'line-through' : 'none';
        button.textContent = task.done ? 'Mark open' : 'Mark done';
        // ❌ forgot: openCount.textContent = …   (the counter is now wrong)
      });
      li.append(span, button);
      return li;
    };

    // ---- initial paint ----
    tasks.forEach((t) => list.append(renderRow(t)));
    openCount.textContent = String(tasks.filter((t) => !t.done).length);

    // ---- every event updates the DOM by hand ----
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const title = input.value.trim();
      if (!title) return;
      const task = { id: crypto.randomUUID(), title, done: false };
      tasks.push(task);
      list.append(renderRow(task));
      openCount.textContent = String(tasks.filter((t) => !t.done).length);
      empty.hidden = true;
      input.value = '';
    });

    toggleList.addEventListener('click', () => {
      showList = !showList;
      list.hidden = !showList;
      empty.hidden = !showList || tasks.length > 0;
      toggleList.textContent = showList ? 'Hide list' : 'Show list';
    });

    return () => {
      host.innerHTML = ''; // throw the hand-made DOM away (and its listeners)
    };
  }, []);

  return <div ref={hostRef} />;
}
