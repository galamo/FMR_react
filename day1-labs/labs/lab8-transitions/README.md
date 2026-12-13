# Lab 8 — `useTransition`

**Non-urgent updates, and how they differ from `useDeferredValue`**

## What this example shows

| Route | What you see |
|---|---|
| **Without → Tabs + search: urgent updates** | Click **Orders (slow)** (≈ 600 ms to render) then **Contact** right away: the page freezes, the click log shows the second click handled late, and Orders flashes before Contact. The search stutters like in Lab 7. |
| **With → Tabs + search: useTransition** | `startTransition(() => setTab(id))`: the old tab stays (dimmed), the pending tab shows a spinner, and a click on Contact interrupts the Orders render. Search uses two states: `setText` (urgent) + `startTransition(() => setQuery(v))`. |
| **Compare → useDeferredValue vs useTransition** | A short table with the exact differences, the same search written both ways, and a "which one?" rule. |
| **Flow → How it runs** | Animated flows: the tab switch with and without a transition, and where each hook plugs in. |

## Key concepts in the code

| Concept | Where |
|---|---|
| Urgent updates | `src/pages/WithoutTransitionPage.tsx` |
| `useTransition`, `isPending`, interruption | `src/pages/WithTransitionPage.tsx` |
| Slow tab / slow list | `src/components/SlowOrders.tsx`, `src/components/SlowResults.tsx` |
| Click → handler delay (`event.timeStamp`) | `src/components/ClickLog.tsx` |
| The comparison table | `src/pages/ComparePage.tsx` |

**Rule of thumb:** you only have the **value** → `useDeferredValue`. You own the **update** (click, submit, navigation, async save) → `useTransition`.

## How to run

```bash
npm run lab8
npm run typecheck:lab8
npm run lint:lab8
```
