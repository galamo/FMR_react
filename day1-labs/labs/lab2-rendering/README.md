# Lab 2 — Rendering and the diffing algorithm

**Module 2 · 70 minutes** (lecture 25 · example 15 · exercises 30)

## What this example shows

A **Kanban task board** instrumented with `useRenderLog`, which writes every *render*, *layout effect*, *effect*, *mount* and *unmount* to an on-screen **Render timeline**. Students don't have to imagine the pipeline: they can watch it, and see keys, element types, batching and Strict Mode change what React does.

```mermaid
flowchart LR
  T[setState] --> R["Render<br/>(pure, may repeat)"] --> D["Reconcile<br/>type · position · key"] --> C["Commit<br/>(atomic)"] --> LE[useLayoutEffect] --> P[Paint] --> E[useEffect]
```

Full diagrams (Fiber units of work, reuse vs remount, batching): [`docs/update-pipeline.md`](docs/update-pipeline.md).

## Key concepts in the code

| Concept | Where |
|---|---|
| Render vs layout effect vs effect order | `src/example/useRenderLog.ts` |
| Logging without re-rendering during render | `src/example/renderLogStore.ts` (microtask flush) |
| Index keys vs stable keys | `TaskBoard.tsx` → `key={keyMode === 'index' ? index : task.id}` |
| Remount by element type change | `TaskBoard.tsx` → focus mode: `<section>` vs `<div>` around `QuickAddEditor` |
| Local state tied to position + key | `TaskRow` (`draft`), `QuickAddEditor` (`mount #`) |
| Parent-driven renders | Type in the filter: every visible `TaskRow` renders |
| Automatic batching, `flushSync` | `src/example/BatchingDemo.tsx` |
| Strict Mode double render / double effect | `src/example/StrictModeToggle.tsx` |

## How to run

```bash
npm run lab2        # Render Lab board + exercises in the top nav
npm run test:lab2
```

### Predict before you click

Write your prediction, then click and read the timeline.

| Action | Predicted renders | Actual |
|---|---|---|
| Type one character in a task title | | Only that `TaskRow` |
| Type one character in the filter | | `TaskBoard` + every visible `TaskRow` |
| Edit a title (don't save), keys = **index**, sort by priority | | No mounts; the draft stays at the *position* → wrong task |
| Same with keys = **id** | | No mounts; the draft moves with its task |
| Toggle focus mode | | `QuickAddEditor` unmount + mount; the typed text is lost; mount # increases |
| "3 setStates in handler" / "in setTimeout" / "after await" | | 1 render each (automatic batching) |
| "3 × flushSync" | | 3 renders |
| Turn Strict Mode on, then do anything | | Every render appears twice; on mount: effect → unmount → effect |

---

## Exercise 1 — The reordered list

**15 min · core**

Starting file: `src/exercises/ex1-reordered-list/RestockList.tsx`

1. Fill in the **Predicted** column of `PREDICTIONS.md` *before* touching anything.
2. Open **Ex 1** in the browser, type `12` next to *USB-C Cable 2m*, sort by stock. Fill in **Actual** from the timeline.
3. Fix the bug.

**Done when:** `npm run test:lab2 -- ex1` passes (type in a row, sort, the value follows the SKU).

## Exercise 2 — The remounting form (stretch)

**15 min · stretch-safe**

Starting file: `src/exercises/ex2-remounting-form/CustomerEditor.tsx`

1. Reproduce both bugs: (a) the first keystroke in *Name* is lost when the "Unsaved changes" banner appears; (b) switching customer keeps the previous customer's name.
2. Fix (a) by keeping the form at a **stable position** in the tree.
3. Fix (b) with an **intentional reset**: switching customer must start a fresh form.
4. Write the 3-line explanation in `EXPLANATION.md`: which DOM nodes and state were reused, and which were remounted.

**Done when:** `npm run test:lab2 -- ex2` passes (it even checks that the `<input>` is the *same DOM node* after the banner appears).

## Going further

- [Render and Commit](https://react.dev/learn/render-and-commit)
- [Preserving and Resetting State](https://react.dev/learn/preserving-and-resetting-state)
- [Rendering Lists: keys](https://react.dev/learn/rendering-lists#keeping-list-items-in-order-with-key)
- [Queueing a Series of State Updates](https://react.dev/learn/queueing-a-series-of-state-updates)
- [`<StrictMode>`](https://react.dev/reference/react/StrictMode)
- [React Fiber Architecture (acdlite)](https://github.com/acdlite/react-fiber-architecture)
