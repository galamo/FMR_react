# Lab 10 — Render, keys and memo

**Index keys, components declared inside components, state vs ref, and memo**

Source plan: `plan/plans_examples/example-plans/02-*.md`

## What this example shows

| Route | What you see |
|---|---|
| **Without → Index keys** | Rows keyed by index: delete or reorder and the typed text/checkbox stays on the wrong row. A row component declared inside its parent remounts on every render. |
| **With → Stable keys** | Rows keyed by id: state follows its row. Mount/cleanup logs prove what React keeps. |
| **Compare → The plan's screen** | Keys, state vs ref (a ref changes without a re-render), and a list with/without `memo` and render counters. |
| **Flow → How it runs** | What the reconciler matches when the key is an index vs an id. |

## Key concepts in the code

| Concept | Where |
|---|---|
| Keys and identity | `src/KeysDemo.tsx` |
| State vs ref | `src/StateRefDemo.tsx` |
| `memo` and render counters | `src/MemoDemo.tsx` |

**Overlap / notes:** Lab 2 (Rendering & diffing: keys, memo, render counts).

## How to run

```bash
npm run lab10
npm run typecheck:lab10
npm run lint:lab10
```
