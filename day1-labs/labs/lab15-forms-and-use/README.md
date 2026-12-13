# Lab 15 — Forms, optimistic UI and use()

**useActionState, useFormStatus, useOptimistic and use(promise)**

Source plan: `plan/plans_examples/example-plans/07-*.md`

## What this example shows

| Route | What you see |
|---|---|
| **Without → Manual forms** | `useFormStatus` in the form's own component (always `pending: false`), likes that wait 800 ms and fail silently, the user fetched in `useEffect` on every mount. |
| **With → React 19 actions** | `useActionState` + Zod, a child `SubmitButton` with `useFormStatus`, `useOptimistic` likes ("nope" rolls back), and one module-level promise read with `use()`. |
| **Flow → How it runs** | A submit through the action; optimistic vs waiting. |

## Key concepts in the code

| Concept | Where |
|---|---|
| Action + validation | `src/with/EditTitleForm.tsx` |
| Pending in a child | `src/with/SubmitButton.tsx` |
| Optimistic rows | `src/with/OptimisticLikes.tsx` |
| `use()` + Suspense | `src/with/UserName.tsx` |
| API | `POST /api/title`, `POST /api/likes`, `GET /api/user` |

**Overlap / notes:** Lab 6 (use() + Suspense).

## How to run

```bash
npm run api          # in another terminal: this lab calls /api/*
npm run lab15
npm run typecheck:lab15
npm run lint:lab15
```
