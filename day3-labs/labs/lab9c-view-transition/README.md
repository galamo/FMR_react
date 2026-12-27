# Lab 9c: ViewTransition and addTransitionType

**Day 3 · Module 9**

`<ViewTransition>` tells React **what** to animate. `startTransition` tells it **when**. `addTransitionType` tells it **why**, so that forward and back can look different. The browser does the animation.

## What this example shows

A product catalog. Click a product and its picture grows into the detail page. Go back, and the page slides the other way.

```mermaid
flowchart LR
  A["startTransition<br/>+ addTransitionType"] --> B["React asks the browser<br/>for a snapshot"]
  B --> C["React updates the DOM"]
  C --> D["second snapshot"]
  D --> E["CSS animates<br/>from one to the other"]
```

The **How it runs** page animates the same flow.

## UI flows: what to click and what to watch

| You do | You see | Why |
|---|---|---|
| **Hard cut**: open a product | the page jumps | a normal state update |
| **ViewTransition**: open a product | the list slides left, the picture grows into place | type `nav-forward`, and the same `name` on both pictures |
| Click **Back to catalog** | the page slides right | type `nav-back` picks another CSS class |
| DevTools → **Rendering** → *Emulate CSS prefers-reduced-motion: reduce*, repeat | the page changes, nothing moves | the CSS turns the animation off. **React does not do it for you** |
| **Support and fallback** | what this browser supports, and the fallback | without support, React updates the page without the animation |

## Key concepts in the code

| Concept | Where |
|---|---|
| `startTransition` + `addTransitionType` | `src/example/WithTransition.tsx` |
| `<ViewTransition>`, `name`, `share`, and a class for each type | `src/example/AnimatedCatalog.tsx` |
| `::view-transition-old` and `::view-transition-new`, reduced motion | `src/example/transitions.css` |
| Support check and CSS fallback | `src/example/supports.ts`, `src/example/FallbackPage.tsx` |

**The rules**
- It only works for updates in `startTransition`, `Suspense` or `useDeferredValue`. A plain `setState` does not animate.
- For `enter` and `exit`, put `<ViewTransition>` **outside** the first DOM element that appears or disappears.
- A `name` must be unique on the page. Put the id in it: `` `photo-${sku}` ``.
- Don't call `document.startViewTransition` yourself in a React app. React wants to control it.

**Browser support**

| | Chrome / Edge | Firefox | Safari |
|---|---|---|---|
| `document.startViewTransition` | 111 | 144 | 18 |
| With types, as React calls it | 125 | 147 | 18.2 |

In older browsers the update still works, without the animation.

## How to run

```bash
npm run day3 -- lab9c     # from the course root, or: cd day3-labs && npm run lab9c
npm run test:lab9c       # inside day3-labs/: exercise tests (they fail until you solve them)
npm run typecheck:lab9c
```

This lab does not need the course API.

---

## Exercise 1: Checkout steps

**Problem:** the steps in `src/exercises/ex1-checkout-steps/Checkout.tsx` jump. Next and Back look the same.

**Students do:**
1. Make each move a Transition with a type: `step-next` or `step-back`.
2. Wrap the step in `<ViewTransition>` and choose the class from the type. The CSS classes are ready.
3. Turn the animation off for reduced motion, in `checkout.css`.

**Done when:** `npm run test:lab9c -- ex1` passes. The tests check:
- Next: the old step goes left, the new one comes from the right;
- Back: the other direction;
- `checkout.css` handles `prefers-reduced-motion`.

> The tests replace the browser's animation with a stub. Look at the real one in the browser too.

## Exercise 2: A modern demo and its fallback

**Problem:** `src/exercises/ex2-safe-quick-view/ProductQuickView.tsx` calls `document.startViewTransition` directly. It crashes in older browsers, ignores reduced motion and competes with React.

**Students do:**
1. Replace the call with `<ViewTransition>` and `startTransition`.
2. Add a CSS fade for browsers without support. Never run both.
3. Respect reduced motion in both versions.
4. Compare the two in `COMPARE.md`: what does the user see, and what is lost?

**Done when:** `npm run test:lab9c -- ex2` passes. The tests check:
- modern browser: one View Transition per click, and no CSS fallback;
- no support: the product still changes, and fades in with CSS;
- reduced motion: the product changes with no fade.

---

## Going further

- React docs: [`<ViewTransition>`](https://react.dev/reference/react/ViewTransition) · [`addTransitionType`](https://react.dev/reference/react/addTransitionType)
- MDN: [View Transition API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API) · [`prefers-reduced-motion`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
- `ViewTransition` and `addTransitionType` are stable since React 19.3
