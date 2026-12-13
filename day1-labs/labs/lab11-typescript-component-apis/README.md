# Lab 11 — TypeScript component APIs

**Unions, generics, exhaustive checks and runtime validation**

Source plan: `plan/plans_examples/example-plans/03-*.md`

## What this example shows

| Route | What you see |
|---|---|
| **Without → Loose types** | `any`, optional everything and `as` casts: "Failed: undefined", a typo'd status, a `rol` key and a draft that wipes the name all compile and break at runtime. |
| **With → Typed APIs** | A discriminated union with an exhaustive `never` check, a generic `NameList<T>`, `satisfies`, `readField`, and Zod `safeParse` at the boundary. `typeErrors.ts` proves the bad calls with `@ts-expect-error`. |
| **Flow → How it runs** | Where the compiler stops each bug, and where only runtime validation can. |

## Key concepts in the code

| Concept | Where |
|---|---|
| Discriminated union + `never` | `src/typed/StatusBanner.tsx` |
| Generic component | `src/typed/NameList.tsx` |
| Runtime validation | `src/typed/userSchema.ts` |
| Compile-time proofs | `src/typed/typeErrors.ts` |

**Overlap / notes:** Lab 3 (Advanced TypeScript for component APIs).

## How to run

```bash
npm run lab11
npm run typecheck:lab11
npm run lint:lab11
```
