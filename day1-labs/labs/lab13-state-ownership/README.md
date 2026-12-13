# Lab 13 — State ownership

**Derived state, controlled vs uncontrolled, reducer + context**

Source plan: `plan/plans_examples/example-plans/05-*.md`

## What this example shows

| Route | What you see |
|---|---|
| **Without → Copied and drilled state** | A filtered list synced with an effect (extra render, can drift), an eagerly controlled title, and settings drilled through every layer. |
| **With → One owner** | The filter is derived during render, the title is uncontrolled until blur, and settings live in a reducer behind `<SettingsContext value>` + `use()`. |
| **Flow → How it runs** | Who owns each piece of state and how an update travels. |

## Key concepts in the code

| Concept | Where |
|---|---|
| Derived vs synced | `src/NotesFilter.tsx` |
| Uncontrolled input | `src/UncontrolledTitle.tsx` |
| Reducer + context | `src/settings/` |
| Prop drilling | `src/drilled/DrilledSettings.tsx` |

**Overlap / notes:** Lab 1 (state shape and derived values).

## How to run

```bash
npm run lab13
npm run typecheck:lab13
npm run lint:lab13
```
