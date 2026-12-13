# Lab 3 — Advanced TypeScript for component APIs

**Module 3 · 65 minutes** (lecture 20 · example 10 · exercises 35)

## What this example shows

A **typed orders table**: data arrives as `unknown`, a type guard validates it, `useOrders()` returns an `AsyncState<Order[]>`, `AsyncView` renders each status exhaustively, and a generic `DataTable<T>` checks every column against the row type. Switch the endpoint to `/api/broken` and the guard turns bad JSON into a typed error instead of a crash.

```mermaid
flowchart LR
  API["API<br/>unknown"] --> G{"guard<br/>x is Order[]"} --> S["AsyncState&lt;Order[]&gt;"] --> V["AsyncView"] --> T["DataTable&lt;Order&gt;"]
```

More diagrams: [`docs/types-as-contract.md`](docs/types-as-contract.md).

## Key concepts in the code

| Concept | Where |
|---|---|
| Discriminated union + exhaustive `switch` + `assertNever` | `src/example/AsyncView.tsx`, `src/example/assertNever.ts`, `shared/types.ts` (`AsyncState`) |
| Generic component, inferred `T` | `src/example/DataTable.tsx` → `DataTable<T>` |
| Mapped type → union, `keyof`, indexed access `T[K]` | `DataTable.tsx` → `Column<T>`, `ColumnFor<T, K>` |
| Re-introducing a type parameter to keep a call sound | `DataTable.tsx` → `renderCell<T, K>` |
| `satisfies` keeps literal keys | `src/example/columns.tsx` → `orderColumns`, `OrderColumnKey` |
| `ComponentPropsWithRef<'button'>`, `Omit`, React 19 ref as prop | `src/example/Button.tsx` |
| `unknown` + type guards instead of `as` | `src/example/parseOrders.ts` |
| Typed custom Hook contract | `src/example/useOrders.ts` |
| Typed render prop (`children: (data: T) => ReactNode`) | `AsyncView.tsx` |

## How to run

```bash
npm run lab3            # typed table + exercises
npm run test:lab3       # includes compile-time tests (they run the TypeScript compiler)
npm run typecheck:lab3  # the same compiler errors, in your terminal
npm run lint:lab3       # Exercise 2 bans `any` and `as`
```

> **Needs the lab API.** Start it first in a second terminal: `npm run api` (see [`api/README.md`](../../../api/README.md)). The tests don't need it.

> **These exercises are graded by the compiler.** The `*.type-test.tsx` files are never executed. Each `// @ts-expect-error` line *must* be a compile error; if your types are too loose, TypeScript reports "Unused '@ts-expect-error' directive" and the test fails.

---

## Exercise 1 — Alert union

**15 min · core**

Starting file: `src/exercises/ex1-alert-union/Alert.tsx`

`Alert` has `type`, `onRetry?`, `autoClose?`, `actionLabel?`, `onAction?`, all optional, so `<Alert type="success" onRetry={…} />` and `<Alert type="error" />` compile. The rules:

| type | allowed extras |
|---|---|
| `success` | `autoClose?` |
| `error` | `onRetry` (**required**), never `autoClose` |
| `warning` | `actionLabel` + `onAction` **together**, or neither |
| `info` | none |

1. Run `npm run typecheck:lab3`: see the 8 "Unused @ts-expect-error" errors in `Alert.type-test.tsx`.
2. Refactor `AlertProps` into a **discriminated union** on `type`.
3. Switch on `props.type` in the component and finish with `assertNever`.

Hints: `?: never` forbids a prop. "Both or neither" is itself a union of two shapes.

**Done when:** `npm run test:lab3 -- ex1` passes. Don't edit the type-test file.

## Exercise 2 — Generic Select + validated fetch (stretch)

**20 min · stretch-safe**

Starting files: `src/exercises/ex2-generic-select-and-fetch/Select.tsx` and `useFetchJson.ts`

1. **`Select<T>`**: replace every `any` with a type parameter so `T` is inferred from `items`, and `value`, `getKey`, `getLabel`, `onChange` are all checked against it.
2. **`useFetchJson<T>(url, guard)`**: return `AsyncState<T>`. The guard is the only way to get a `T`; JSON that fails it becomes `{ status: 'error' }`. A response for an old `url` must be ignored.
3. **Rule:** no `any`, no `as`. `npm run lint:lab3` enforces it for this folder.

**Done when:** `npm run test:lab3 -- ex2` passes and `npm run lint:lab3` shows no errors for `ex2-*`.

## Going further

- [TypeScript with React](https://react.dev/learn/typescript)
- [Narrowing & discriminated unions](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions)
- [Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html) · [Mapped types](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html) · [Indexed access types](https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html)
- [The `satisfies` operator](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html#the-satisfies-operator)
- [React 19: `ref` as a prop](https://react.dev/blog/2024/12/05/react-19#ref-as-a-prop)
