# The lifecycle of a form Action

## One submit, step by step

```mermaid
sequenceDiagram
  actor U as User
  participant F as <form action={formAction}>
  participant B as SubmitButton (useFormStatus)
  participant A as saveCustomer(prev, formData)
  participant S as lab API
  U->>F: click Save / press Enter
  F->>A: start the Action in a transition (FormData)
  F-->>B: pending = true → disabled, "Saving…"
  A->>A: validate (instant feedback)
  alt invalid
    A-->>F: { status: 'invalid', fieldErrors, values }
  else valid
    A->>S: PATCH /api/customers/:id
    alt 422
      S-->>A: { fieldErrors }
      A-->>F: { status: 'invalid', fieldErrors, values }
    else 500 / network
      A-->>F: { status: 'error', message, values }
    else 200
      S-->>A: customer
      A-->>F: { status: 'saved', customer }
    end
  end
  F-->>B: pending = false
  Note over F: React resets the form to defaultValue → we pass state.values, so nothing typed is lost
```

## The state is a union, not a bag of booleans

```ts
type CustomerFormState =
  | { status: 'idle' }
  | { status: 'invalid'; fieldErrors: FieldErrors; values: CustomerPatch }
  | { status: 'error'; message: string; values: CustomerPatch }
  | { status: 'saved'; customer: Customer };
```

With `isSaving`, `error`, `saved` and `fieldErrors` as separate states you can end up "saving and saved and errored" at once. With a union, only the four real situations exist.

## Accessible errors

```html
<label for="c-email">Email</label>
<input id="c-email" name="email" aria-invalid="true" aria-describedby="c-email-error" />
<small id="c-email-error">Enter a valid email address</small>

<p role="alert">Could not save: …</p>      <!-- announced immediately -->
<p role="status">Saved Grace Hopper.</p>   <!-- announced politely -->
```

| Problem | Fix |
|---|---|
| A screen reader says "edit text, blank" | a `<label>` for every input (`htmlFor` + `useId`) |
| The error doesn't say which field | `aria-invalid` + `aria-describedby` pointing at the error's id |
| A failed save goes unnoticed | `role="alert"` |
| Double submit | the button reads `useFormStatus().pending` |

## useOptimistic

```mermaid
stateDiagram-v2
  direction LR
  [*] --> showingSaved
  showingSaved --> showingOptimistic: addOptimistic(text) inside the Action
  showingOptimistic --> showingSaved: Action ends (success: the saved list has the real note)
  showingOptimistic --> showingSaved: Action ends (failure: nothing to undo)
```

The optimistic value is **derived** from the real state plus pending updates. It is not a second source of truth, so there is nothing to roll back.

## use() + Suspense: the promise must be stable

`use(promise)` suspends until the promise settles. Creating the promise during render would create a new one on every render, an infinite suspend loop. `customerResource.ts` caches promises by `id:version`. A save bumps `version`, which creates a new promise and makes the summary suspend and reload. This hand-written cache has no invalidation, no garbage collection and no sharing between widgets. When you need those, use TanStack Query (Lab 6).

## Three ways to write

| | useState + onSubmit | Action + useActionState | TanStack Query mutation |
|---|---|---|---|
| Owner while editing | your state | the DOM (uncontrolled) | the query cache |
| Pending / error | you write it | React | `mutation.isPending` |
| Other widgets update | if you tell them | if you tell them | every reader of the key |
| Optimistic | by hand | `useOptimistic` | `onMutate` + rollback |
| Use it for | tiny local forms | form submits | shared server state |
