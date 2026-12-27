# Lab 10c: React DevTools Profiler

**Day 3 · Module 10**

The Profiler tab records your app and answers three questions: **what** rendered, for **how long**, and **why**.

You need [React Developer Tools](https://react.dev/learn/react-developer-tools) (Chrome, Edge or Firefox). It adds two tabs:

| Tab | Shows |
|---|---|
| Components | the component tree, with props, state and Hooks |
| Profiler | recordings of the renders |

## How to record

1. Profiler settings (the gear): turn on **Record why each component rendered while profiling**.
2. Press Record.
3. Do **one** action in the app.
4. Press Stop, and choose the tallest commit.

## How to read it

| You see | It means | It answers |
|---|---|---|
| Commit bars | one bar for each time React updated the page | When was it slow? |
| Flamegraph | the component tree of one commit. Wide and yellow: slow. Blue-green: fast. Grey: did not render | Which branch? |
| Ranked | the same commit as a list, slowest first | Which component first? |
| `12ms of 85ms` | 12 for the component alone, 85 with its children | Is it me, or my children? |
| Why did this render? | the reason, see below | What do I change? |

| Reason | First thing to check |
|---|---|
| Props changed | is a prop a new object, array or function on every render? |
| State or Hooks changed | is the state in the right component? |
| Context changed | is the context value a new object on every render? |
| The parent component rendered | `memo`, or move the state down |
| This is the first time the component rendered | nothing: it must render once |

## What this example shows

A dashboard with a search box. Only the table uses the text.

| Part | Cost | Needs the text? | Without | With |
|---|---|---|---|---|
| Header | 2 ms | no | renders | skipped |
| SearchInput | 1 ms | yes | renders | renders |
| UsersTable | 35 ms | yes | renders | renders |
| AnalyticsChart | 85 ms | no | renders | skipped |
| Sidebar | 7 ms | no | renders | skipped |
| **One letter** | | | **130 ms** | **36 ms** |

The costs are fake, so every computer shows the same picture. Here `memo` is only a way to see a before and an after.

## UI flows: what to click and what to watch

| You do | You see |
|---|---|
| **All parts render**: record, type “React” | five tall commits. Ranked starts with AnalyticsChart |
| Click AnalyticsChart in the recording | “The parent component rendered” |
| **Only what changed**: the same recording | short commits. AnalyticsChart is grey |
| The Commits panel in the page | the same numbers, without DevTools |

> The labs do not use StrictMode, because in development it renders every component twice.

## How to run

```bash
npm run day3 -- lab10c     # from the course root, or: cd day3-labs && npm run lab10c
npm run test:lab10c       # inside day3-labs/: exercise tests (they fail until you solve them)
npm run typecheck:lab10c
```

This lab does not need the course API.

---

## Exercise 1: A context value that is always new

**File:** `src/exercises/ex1-context-value/CartProvider.tsx`

**Problem:** a clock tick renders every cart reader. The Profiler says “Context changed”, but the cart did not change.

**Students do:** find the new object, and make the value change only when the cart changes.

**Done when:** `npm run test:lab10c -- ex1` passes.

## Exercise 2: A memo that does nothing

**File:** `src/exercises/ex2-memo-that-does-nothing/OrdersPage.tsx`

**Problem:** `OrdersTable` is `memo`, but it renders on every letter of the note.

**Students do:** record it, read which three props changed, and make each one stable.

**Done when:** `npm run test:lab10c -- ex2` passes. The tests check that a new status still renders the table.

---

## Going further

- [React Developer Tools](https://react.dev/learn/react-developer-tools)
- [memo](https://react.dev/reference/react/memo)
