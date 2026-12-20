# Lab 22 — useRef vs useState

**Values that render, values that don't, and forms built both ways**

## What this example shows

| Route | What you see |
|---|---|
| **Example → Hidden counter** | A password form that counts wrong attempts in `useRef`. The count changes without a render, and only the 3rd miss sets state and shows "Locked". **Peek** shows the ref's value by writing to the DOM. Next to it: the same form with the counter in `useState`. |
| **Compare → Signup** | Two signup forms with one Zod schema. Ref form: uncontrolled inputs, read and validated only on **Apply**. State form: controlled inputs, errors derived live after blur. Below them: a tradeoffs table. |

Each card has a **renders** badge (`src/useRenderBadge.ts`). The badge is itself a ref: it counts renders in an effect and writes the number to the DOM, so it never causes a render.

## Key concepts in the code

| Concept | Where |
|---|---|
| Counter in a ref, state only for what is shown | `src/PasswordAttempts.tsx` |
| Uncontrolled inputs + refs + validate on submit | `src/SignupForms.tsx` → `RefSignupForm` |
| Controlled inputs + derived errors | `src/SignupForms.tsx` → `StateSignupForm` |
| Shared Zod schema, `z.flattenError` | `src/signupSchema.ts` |
| Render count without rendering | `src/useRenderBadge.ts` |

**Try it:**
1. Hidden counter: miss twice, then click **Peek**. The ref says 2 and the badge did not move on the 2nd miss.
2. Signup: type a full name in both forms. The left badge stays still, the right one climbs with every key.
3. Apply an empty ref form: all four errors appear at once and focus moves to the first bad field.

**Overlap / notes:** Lab 12 (refs), Lab 15 (Zod + forms with actions).

## How to run

```bash
npm run lab22
npm run typecheck:lab22
npm run lint:lab22
```

StrictMode runs mount effects twice in dev, so badges start at 2.
