# Lab 9 — Declarative UI

**UI as a function of state, versus hand-written DOM updates**

Source plan: `plan/plans_examples/example-plans/01-*.md`

## What this example shows

| Route | What you see |
|---|---|
| **Without → Imperative DOM** | A task list written with `innerHTML` / `createElement` and manual updates. Toggling a task forgets to update the "open" counter: the screen and the data drift apart. |
| **With → React** | `TasksApp` keeps the tasks in `useState`; `TaskList` and `TaskItem` render from it, and "Open tasks" is derived, so it can't be wrong. |
| **Flow → How it runs** | Toggle a task in both versions: one event, then who updates which DOM node. |

## Key concepts in the code

| Concept | Where |
|---|---|
| State → UI, derived values | `src/declarative/TasksApp.tsx` |
| Props down, events up | `src/declarative/TaskList.tsx`, `TaskItem.tsx` |
| The imperative version (and its bug) | `src/imperative/ImperativeTasks.tsx` |

**Overlap / notes:** Lab 1 (React alignment: declarative widget vs a legacy imperative one).

## How to run

```bash
npm run lab9
npm run typecheck:lab9
npm run lint:lab9
```
