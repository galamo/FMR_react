# Lab 1 — React alignment

**Module 1 · 65 minutes** (lecture 20 · diagnostic 10 · example 10 · exercises 25)

## What this example shows

An **Order Summary widget** (line items, coupon, shipping, live total, "Place order") built twice:

- `src/example/legacy/OrderSummaryWidget.tsx`: one component that works on the happy path but breaks the Rules of React: it mutates props, is impure, keeps derived data in state, calls a Hook conditionally, and has no labels or keyboard support.
- `src/example/refactored/features/orders/`: the same widget split into one state owner and small, pure children. Data flows down, events flow up, and the total is derived.

```mermaid
flowchart TB
  OS["OrderSummary<br/>state: quantities, coupon, shipping"]
  OS -->|lines| LIL[LineItemList]
  OS -->|applied| CF["CouponField<br/>local: draft"]
  OS -->|value| SP[ShippingPicker]
  OS -->|"pricing (derived)"| TP[TotalPanel]
  LIL -.->|onQuantityChange| OS
  CF -.->|onApply / onRemove| OS
  SP -.->|onChange| OS
```

More diagrams (browser pipeline, JSX → elements → DOM) are in [`docs/flow-html-css-js-react.md`](docs/flow-html-css-js-react.md).

### Rule of React → where legacy breaks it → how refactored fixes it

| Rule | Legacy (`legacy/OrderSummaryWidget.tsx`) | Refactored (`refactored/features/orders/`) |
|---|---|---|
| Components are pure | ❌1 `Date.now()` / `Math.random()` id in render | Id created in the `handlePlaceOrder` event handler (`OrderSummary.tsx`) |
| Hooks only at the top level | ❌2 `allowCoupons ? useState('') : null` | `CouponField` is rendered conditionally; its Hooks are always called |
| Don't store derived data | ❌3 `total` state + Effect → first paint shows $0.00 | `calculateOrderPricing` runs during render (`hooks/useOrderPricing.ts`) |
| Props are read-only | ❌4 `item.unitPrice.amountCents = …`, `item.quantity = …` | `quantities` state + `initialLines.map(l => ({...l}))`; the demo **freezes** the props |
| Semantic, accessible HTML | ❌5 ❌7 ❌8 div headings, no labels, clickable spans | `<table>` with caption, `<fieldset>/<legend>`, `<label>`, real `<button>`s |
| Stable keys | ❌6 `key={index}` | `key={line.sku}` |
| One owner per state | Everything in one component | `OrderSummary` owns order state; `CouponField` owns only its draft text |

## Key concepts in the code

| Concept | Where |
|---|---|
| State owner + data down / events up | `refactored/features/orders/components/OrderSummary.tsx` |
| Derived values, no Effect | `refactored/features/orders/hooks/useOrderPricing.ts` |
| Colocated local state | `components/CouponField.tsx` (`draft`, `error`) |
| Controlled component | `components/ShippingPicker.tsx` |
| Composition via `children` and slots | `OrderSummary` `children`, `TotalPanel` `action` slot |
| Feature folder + public `index.ts` | `refactored/features/orders/index.ts` |
| Proving no mutation | `RefactoredDemo.tsx` → `deepFreeze(createSampleLines())` |

## How to run

```bash
npm run lab1            # opens the lab: Legacy / Refactored / exercises in the top nav
npm run test:lab1       # exercise tests (they fail until you solve them)
npm run lint:legacy     # the 13 lint errors in the legacy widget
npm run lint:lab1       # lint this lab (starter exercises have errors on purpose)
```

> **Exercise 1 needs the lab API.** Start it first in a second terminal: `npm run api` (see [`api/README.md`](../../../api/README.md)). The tests don't need it.

**What to click in the legacy widget:** type `SAVE10`, click **Apply** twice (the discount applies twice). Click **Place order**: the parent's data (right panel) has changed. Watch the order id change on every render.

---

## Diagnostic exercise — props, state, events, composition

**10 min · pairs · run it right after the lecture**

Starting file: `src/exercises/ex0-diagnostic/ProductPage.tsx`

1. Answer the 6 questions in `DIAGNOSTIC.md` *before* running anything.
2. Discuss with the class (3 min).
3. Fix the one bug: the cart badge never updates.

**Done when:** `npm run test:lab1 -- ex0` passes.

## Exercise 1 — Code review

**25 min · core**

Starting file: `src/exercises/ex1-code-review/InvoicePreviewWidget.tsx`

The widget looks fine in the browser, but contains **5 seeded mistakes**.

1. Read the code. Fill in `REVIEW.md`: issue · rule broken · fix.
2. Fix the code.
3. Run `npm run lint:lab1`: which findings did lint catch, and which only a human or a test could catch?

The tests freeze the props, render the component twice and compare, render on the "server" (no Effects), query by label and by role, and spy on the API.

**Done when:** `npm run test:lab1 -- ex1` passes.

## Exercise 2 — Feature folder & ownership (stretch)

**Stretch-safe:** if time runs out, this becomes homework.

Starting file: `src/exercises/ex2-feature-folder/InvoiceWorkspace.tsx`

1. Change the currency in the browser: nothing else follows. Find out why (three components each have their own `currency` state).
2. Lift `currency` to its **one** correct owner.
3. Split the file into `features/invoices/{components/, hooks/, types.ts, index.ts}`. Keep `InvoiceWorkspace.tsx` as the entry (it can just re-export).
4. Remove every `react-hooks/rules-of-hooks` error (hint: a Hook inside `.map()`, and a Hook after an early return).

**Done when:** `npm run test:lab1 -- ex2` passes (behaviour, folder structure, and an ESLint run inside the test).

## Going further

- [Thinking in React](https://react.dev/learn/thinking-in-react)
- [Keeping Components Pure](https://react.dev/learn/keeping-components-pure)
- [Rules of React](https://react.dev/reference/rules)
- [Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure) · [Sharing State Between Components](https://react.dev/learn/sharing-state-between-components)
- [Passing JSX as children](https://react.dev/learn/passing-props-to-a-component#passing-jsx-as-children)
