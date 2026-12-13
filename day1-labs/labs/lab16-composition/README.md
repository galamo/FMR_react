# Lab 16 — Composition, slots, ref as a prop

**children slots, a UI package (MUI), React 19 ref prop and context shorthand**

Source plan: `plan/plans_examples/example-plans/08-*.md`

## What this example shows

| Route | What you see |
|---|---|
| **Without → Configuration** | A panel configured through props, a table made of divs, a `forwardRef` input and a theme drilled through each layer. |
| **With → Composition** | MUI `Card` panel with a `children` slot, MUI `Table`, `ref` as a normal prop, `<ThemeContext value>` + `use(ThemeContext)`. |
| **Flow → How it runs** | A new requirement against both APIs; drilling vs context. |

## Key concepts in the code

| Concept | Where |
|---|---|
| Slot | `src/with/Panel.tsx` |
| UI package table | `src/with/PeopleTable.tsx` |
| ref as a prop | `src/with/TextField.tsx` |
| Context shorthand | `src/with/theme/` |

**Overlap / notes:** Lab 1 (children/slots), Lab 3 (ref as a prop), Lab 13 (context).

## How to run

```bash
npm run lab16
npm run typecheck:lab16
npm run lint:lab16
```
