# Lab 9a: Activity

**Day 3 · Module 9**

`<Activity>` hides part of the page without destroying it. React keeps the state and the DOM, and cleans up the Effects.

| | `{open && <Tab />}` | `<Activity mode={open ? 'visible' : 'hidden'}>` |
|---|---|---|
| State (`useState`) | lost | **kept** |
| DOM (typed text, scroll, video position) | lost | **kept** |
| Effects (timers, subscriptions) | cleaned up | **cleaned up**, and run again when visible |
| Memory | freed | still used |

## What this example shows

An order page with three tabs: a filtered list, a note and a live feed. First with `&&`, then with `Activity`. Two more pages show pre-rendering, and one trap: a hidden `<audio>` keeps playing.

```mermaid
flowchart LR
  V["visible<br/>Effects running"] -- "mode = hidden" --> C["Effect cleanup"]
  C --> H["hidden (display: none)<br/>state and DOM kept"]
  H -- "mode = visible" --> E["same state and DOM<br/>Effects run again"]
```

The **How it runs** page animates the same flow.

## UI flows: what to click and what to watch

| You do | You see | Why |
|---|---|---|
| **Conditional render**: filter by "ada", type a note, switch tabs and come back | the filter and the note are gone | the tab was unmounted |
| **Activity**: do the same | both are still there | the tab was hidden, not unmounted |
| Open **Live feed**, then leave it (both pages) | open connections go to 1, then back to 0 | Effects are cleaned up in both versions |
| **Pre-render**: wait a moment, then open both reports | the left one loads, the right one is ready | a hidden `Activity` renders early, at low priority |
| **Media trap**: play, then hide the panel | the music goes on | hiding is only `display: none`. The `<audio>` is still in the page |
| Tick **Pause in an Effect cleanup** and repeat | it pauses, and continues from the same place | the cleanup runs when the panel is hidden |

> In development, Strict Mode runs each new Effect twice, so the connection log shows one extra connect and disconnect.

## Key concepts in the code

| Concept | Where |
|---|---|
| Conditional rendering | `src/example/WithoutActivity.tsx` |
| `mode="visible"` and `mode="hidden"` | `src/example/WithActivity.tsx` |
| Pre-rendering with `use()` and `Suspense` | `src/example/PrerenderPage.tsx` |
| Pausing media in a `useLayoutEffect` cleanup | `src/example/MediaTrapPage.tsx` |

Pre-rendering loads data that is read with `use()`. Data fetched in an Effect does not load early, because the Effects of a hidden `Activity` do not run.

## How to run

```bash
npm run api              # terminal 1 (course root): the course API
npm run day3 -- lab9a     # terminal 2 (course root), or: cd day3-labs && npm run lab9a
npm run test:lab9a       # inside day3-labs/: exercise tests (they fail until you solve them)
npm run typecheck:lab9a
```

> Only the **Pre-render** page needs the course API.

---

## Exercise 1: Support desk

**Problem:** in `src/exercises/ex1-support-desk/SupportDesk.tsx`, an agent writes half a reply, checks the stock, and comes back to an empty box. The stock feed also stays open for ever.

**Students do:**
1. Keep the three panels alive with `<Activity>`.
2. Return a cleanup from the Effect in `StockPanel`.

**Done when:** `npm run test:lab9a -- ex1` passes. The tests check:
- the half-written reply and the refund percent survive;
- a stock feed is open only while the Stock panel is visible.

## Exercise 2: Hidden side effects

**Problem:** in `src/exercises/ex2-hidden-side-effects/CallPanel.tsx`, the panel is hidden, but the music plays on and the browser tab still says "On call".

**Students do:**
1. Put the old `document.title` back in a cleanup.
2. Pause the `<audio>` in a cleanup. Choose the deps so that changing the customer does not pause it.

**Done when:** `npm run test:lab9a -- ex2` passes. The tests check:
- the music pauses when hidden, and the `<audio>` node is the same one afterwards;
- the title goes back while hidden, and is set again when shown;
- changing the customer does not pause the music.

---

## Going further

- React docs: [`<Activity>`](https://react.dev/reference/react/Activity) · [My hidden components have unwanted side effects](https://react.dev/reference/react/Activity#my-hidden-components-have-unwanted-side-effects)
- `Activity` is stable since [React 19.2](https://react.dev/blog/2025/10/01/react-19-2)
