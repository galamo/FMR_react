# Lab 7 — Forms, Actions and optimistic UI

**Day 2 · Module 7 · 70 minutes** (lecture 25 · example 15 · exercises 30)

## What this example shows

A **customer editor** whose form submits through a React 19 **Action**:
- `useActionState` holds the result;
- `useFormStatus` disables the button while it saves;
- errors from the client and from the server (422) are **linked to their fields** for screen readers;
- a failed save **keeps what you typed**.

Next to it, a **summary** card reads the saved customer with **`use()` + Suspense** and reloads after each save. Below, **order notes** use **`useOptimistic`**: a note appears instantly with "Sending…" and disappears cleanly if the server fails. A second page writes the same field **three ways** (useState, Action, TanStack mutation) so you can compare who owns what.

```mermaid
sequenceDiagram
  actor U as User
  participant F as form action
  participant A as saveCustomer
  participant S as lab API
  U->>F: Save
  F->>A: FormData (pending = true)
  A->>S: PATCH /api/customers/:id
  S-->>A: 200 / 422 fieldErrors / 500
  A-->>F: next state (saved | invalid | error) + submitted values
```

More diagrams: [`docs/action-lifecycle.md`](docs/action-lifecycle.md). The **How it runs** page animates a submit and an optimistic note.

## UI flows: what to click and what to watch

Open **DevTools → Network**. To check accessibility, use the keyboard only, or turn on VoiceOver (⌘F5).

| You do | You see | Why |
|---|---|---|
| Open the page | "Loading form…" and a skeleton, then both cards | `use(promise)` suspends; `<Suspense>` shows the fallback |
| Clear **Name**, type `x` in **Email**, **Save** | two red messages under their fields; no request | client validation; `aria-invalid` + `aria-describedby` |
| Fix them, **Save** | button says "Saving…" and is disabled for 700 ms; then "Saved" | `useFormStatus().pending` |
| …the right card | suspends, then shows the new values | a new promise (`version + 1`) → `use()` suspends again |
| Tick **Make the next save fail**, edit, **Save** | an alert; your edits are still in the fields | the Action returns `values`; they come back as `defaultValue` |
| Switch **Customer** | a fresh form | `key={customerId}` remounts the editor |
| **Add note** | the note appears at once, greyed with "Sending…", then turns normal (900 ms) | `useOptimistic` |
| Tick **Make the next note fail**, add one | it appears, then disappears; an alert; the text is back in the box | the optimistic view ends with the Action, so there is nothing to roll back |
| **Three ways to write** page | the same tier change, three owners | compare the table at the bottom |
| **Reset data** | everything reloads | `POST /api/__reset` |

## Key concepts in the code

| Concept | Where |
|---|---|
| A form Action: `(prev, formData) => nextState`, a typed union result | `src/example/saveCustomer.ts` |
| `<form action>` + `useActionState`, uncontrolled fields, `defaultValue` from state | `src/example/CustomerEditor.tsx` |
| `useFormStatus` must be used **inside** the form | `src/example/SubmitButton.tsx` |
| Server validation (422 `fieldErrors`) shown like client validation | `saveCustomer.ts` + `api/domain/day2.ts` |
| Accessible errors: `<label>`, `aria-invalid`, `aria-describedby`, `role="alert"` / `"status"` | `CustomerEditor.tsx` |
| `useOptimistic`: temporary view, real state stays the owner | `src/example/OrderNotes.tsx` |
| `use(promise)` with promises cached outside render | `src/example/customerResource.ts`, `CustomerSummary.tsx` |
| useState vs Action vs mutation | `src/example/threeWaysToWrite/` |

## How to run

```bash
npm run api              # terminal 1 (course root): the course API
npm run day2 -- lab7     # terminal 2 (course root), or: cd day2-labs && npm run lab7
npm run test:lab7        # inside day2-labs/: exercise tests (they fail until you solve them)
```

> The tests don't need the API: they run the same routes in-process.

---

## Exercise 1 — An accessible edit form (15 min)

**Problem:** `src/exercises/ex1-accessible-edit-form/ProductEditForm.tsx` edits a product's name and price with five `useState`s and `onSubmit`. It has bugs:
- inputs without labels;
- one generic "Required" message that doesn't say which field;
- a button that never disables;
- a failed save that throws away what you typed.

**Students do:**
1. Write `saveProduct` in `saveProduct.ts`. It returns a `ProductFormState` and checks:
   - name required;
   - price > 0;
   - a server 422 becomes field errors.
2. Switch to `<form action={formAction}>` + `useActionState`. Delete the `useState`s and `onSubmit`.
3. Add a `SubmitButton` with `useFormStatus`: disabled and "Saving…" while pending.
4. Make it accessible:
   - label every input;
   - link each error with `aria-invalid` + `aria-describedby`;
   - show failures in `role="alert"` and "Saved" in `role="status"`.
5. Keep the typed values after a failure (`defaultValue={state.values…}`).

**Done when:** `npm run test:lab7 -- ex1` passes. The tests find inputs **by label**, read each error **through `aria-describedby`**, check the disabled "Saving…" button, and check that a failed save (`failNext`) keeps the text.

## Exercise 2 — Optimistic notes (15 min, stretch-safe)

**Problem:** `src/exercises/ex2-optimistic-notes/NotesPanel.tsx` shows a new note only after the server answers (900 ms) and ignores failures.

**Students do:**
1. Add `useOptimistic` over `notes`. The new note shows **immediately** with "Sending…".
2. Submit through a form Action so `addOptimistic` runs inside a transition.
3. On success, add the real note to `notes`: exactly one copy, no "Sending…".
4. On failure, the optimistic note disappears by itself. Show an alert and put the text back in the input.

**Done when:** `npm run test:lab7 -- ex2` passes. The tests check:
- "Sending…" shows **before** the response;
- exactly one copy appears after success;
- on failure (`failNext('POST /orders/:id/notes')`), the note is gone, an alert shows, and the input has the text again.

---

## Going further

- React: [`useActionState`](https://react.dev/reference/react/useActionState) · [`useFormStatus`](https://react.dev/reference/react-dom/hooks/useFormStatus) · [`useOptimistic`](https://react.dev/reference/react/useOptimistic) · [`<form action>`](https://react.dev/reference/react-dom/components/form) · [`use`](https://react.dev/reference/react/use)
- [WAI: form instructions and errors](https://www.w3.org/WAI/tutorials/forms/notifications/) · [MDN: `aria-describedby`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-describedby)
- Warm-up demo without exercises: Day 1, Lab 15 (`npm run day1 -- lab15`)
