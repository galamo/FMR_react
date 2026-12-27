# Lab 9b: useEffectEvent

**Day 3 · Module 9**

An Effect sometimes needs to **read** a value without **restarting** when that value changes. `useEffectEvent` is for that value.

| The value… | Put it in |
|---|---|
| should restart the Effect (`orderId`: a different chat) | the dependency array |
| is only read when something happens (`theme`: the color of a message) | `useEffectEvent` |

## What this example shows

A chat for one order. Messages appear in the current theme. Three versions:

| Version | Changing the theme | Next message |
|---|---|---|
| `theme` in the deps | reconnects | right color |
| `theme` left out, linter silenced | stays connected | **old color** (stale) |
| `useEffectEvent` | stays connected | right color |

```mermaid
flowchart LR
  O["orderId changes"] --> R["Effect restarts:<br/>disconnect, connect"]
  T["theme changes"] --> N["Effect does nothing"]
  M["a message arrives"] --> F["Effect Event runs"]
  F --> L["reads the latest theme"]
```

The **How it runs** page animates the same flow.

## UI flows: what to click and what to watch

| You do | You see | Why |
|---|---|---|
| **Reconnects**: tick **Dark messages** | "Times connected" goes up after half a second | `theme` is a dependency |
| **Stale value**: tick it and wait for a message | the message is still light | the Effect remembers the first render |
| **useEffectEvent**: tick it and wait | the message is dark, the counter does not move | the Effect Event reads the latest props |
| **useEffectEvent**: change the order | the counter goes up | `orderId` is still a real dependency |
| **Side by side** | all three at once | |

## Key concepts in the code

| Concept | Where |
|---|---|
| The value in the deps | `src/example/ReconnectingChat.tsx` |
| The value left out, and what the linter would say | `src/example/StaleChat.tsx` |
| `useEffectEvent` | `src/example/EffectEventChat.tsx` |

**The rules**
- Call an Effect Event only from an Effect, or from another Effect Event.
- Don't put it in a dependency array.
- Don't pass it to another component or Hook.
- Don't use it for `onClick`. A normal function is right there.
- Don't use it to hide a real dependency.

`eslint-plugin-react-hooks` checks the first three.

## How to run

```bash
npm run day3 -- lab9b     # from the course root, or: cd day3-labs && npm run lab9b
npm run test:lab9b       # inside day3-labs/: exercise tests (they fail until you solve them)
npm run typecheck:lab9b
```

This lab does not need the course API.

`npm run lint:lab9b` reports one error on purpose, until you solve Exercise 2.

---

## Exercise 1: Autosave a draft

**Problem:** `src/exercises/ex1-autosave-draft/ReplyEditor.tsx` saves every 5 seconds, but each keystroke restarts the timer. While the agent is typing, nothing is saved.

**Students do:**
1. Move the save into an Effect Event that reads the latest text, checkbox and `onSave`.
2. Keep only the real dependency in the array.

**Done when:** `npm run test:lab9b -- ex1` passes. The tests check:
- a save every 5 seconds while the agent keeps typing, with the latest text;
- the latest checkbox is saved, and a new `onSave` function does not restart the timer;
- the timer does restart when the order changes.

## Exercise 2: Page views and shortcuts

**Problem:** `src/exercises/ex2-page-views-and-shortcuts/` uses Effect Events in the wrong places:
- `useShortcut` removes and adds its listener on every render;
- `ProductPage` hides `sku` inside an Effect Event, so the second product is never logged;
- an Effect Event is used as a click handler.

**Students do:**
1. Use an Effect Event **inside** `useShortcut`, so there is one listener and it calls the latest callback.
2. Log one view per product: `sku` is a real dependency, the cart count is only read.
3. Make `addToCart` a normal function.

**Done when:** `npm run test:lab9b -- ex2` passes. The tests check:
- one listener, and the latest callback;
- one log per product, with the cart count at that moment;
- the linter finds nothing in the folder.

> In development, Strict Mode logs the first view twice. The tests run without Strict Mode.

---

## Going further

- React docs: [`useEffectEvent`](https://react.dev/reference/react/useEffectEvent) · [Separating Events from Effects](https://react.dev/learn/separating-events-from-effects)
- `useEffectEvent` is stable since [React 19.2](https://react.dev/blog/2025/10/01/react-19-2)
