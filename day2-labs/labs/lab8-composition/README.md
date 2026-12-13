# Lab 8 — Composition and component contracts

**Day 2 · Module 8 · 70 minutes** (lecture 25 · example 15 · exercises 30)

## What this example shows

A small **panel kit** (`src/example/panel-kit/`) built like a real package:
- a **compound** `Panel` with slots (`Header`, `Body`, `Actions`);
- a `Disclosure` that is **controlled or uncontrolled** (enforced by its type);
- a `SearchField` that takes `ref` as a normal prop and exposes only `{ focus, clear }`;
- a public `index.ts`, and a `package.json` with `exports` and **peer dependencies**.

Two widgets use it through the public entry only. Ours renders in the main root. The **returns team's** widget renders in **its own React root**, and its "/" shortcut focuses the search through the handle. Everything is real HTML: named regions, headings, and buttons with `aria-expanded`.

```mermaid
flowchart LR
  Tokens[tokens.css + shared/ui] --> Kit[panel-kit<br/>Panel · Disclosure · SearchField]
  Kit --> Entry[index.ts<br/>public exports + types]
  Entry --> W1[OrdersWidget<br/>main root]
  Entry --> W2[ReturnsWidget<br/>other team, own root]
  Peer[(react, react-dom<br/>peerDependencies)] -.-> Kit
```

More diagrams and tables: [`docs/panel-contract.md`](docs/panel-contract.md). The **How it runs** page animates a keyboard user and the "/" shortcut.

## UI flows: what to click and what to watch

Try this page **without the mouse**, then with VoiceOver (⌘F5) or DevTools → Elements → **Accessibility** tree.

| You do | You see | Why |
|---|---|---|
| Open **Two teams, one kit** | two panels; the returns list loads from the API | two roots, one kit |
| **Tab** | focus rings on the heading buttons, the search, the action buttons | real `<button>`s and inputs |
| **Enter** / **Space** on "Returns desk" | it collapses; the Actions footer disappears | `aria-expanded` + `hidden` |
| Press **/** anywhere (not in a field) | the returns search gets focus; no "/" typed | `useImperativeHandle` → `focus()`; `preventDefault` |
| Type "grace", click **Clear search** | the field empties, the list comes back | the handle's `clear()` |
| **Show all** in "Orders to ship" | the Disclosure opens; its own toggle works too | controlled Disclosure (`open` + `onOpenChange`) |
| Narrow the window | the search label becomes visually hidden (still read aloud) | callback ref with a `ResizeObserver` and cleanup |
| **Kit examples (living docs)** | the 4 supported usages; "Toggle example 3 from outside" | controlled vs uncontrolled |
| Accessibility tree | `region "Returns desk"`, `heading level 3`, `button expanded` | `<section aria-labelledby>`, `<h3>`, `aria-expanded` |
| In `consumer/ReturnsWidget.tsx`, import from `'../panel-kit/SearchField'`, run `npm run lint:lab8` | `no-restricted-imports` error | consumers can only use the public entry |

## Key concepts in the code

| Concept | Where |
|---|---|
| Compound component + slots; `<Context value>` (React 19) | `panel-kit/Panel.tsx`, `PanelContext.ts` |
| Controlled XOR uncontrolled as a union type | `panel-kit/Disclosure.tsx` (`OpenState`), `useControllableState.ts` |
| Semantic, accessible structure: region, heading, `aria-expanded`, `aria-controls`, `hidden` | `Panel.tsx`, `Disclosure.tsx` |
| `ref` as a prop, `useImperativeHandle` with a tiny handle | `panel-kit/SearchField.tsx` |
| Callback ref with cleanup (`ResizeObserver`) | `SearchField.tsx` → `observeWidth` |
| Public entry, `exports`, `peerDependencies`, `sideEffects` | `panel-kit/index.ts`, `panel-kit/package.json` |
| Styles only on design tokens | `panel-kit/panel-kit.css` + `shared/ui/tokens.css` |
| Living docs | `panel-kit/Panel.examples.tsx` |
| A consumer in another root, public entry only (ESLint rule) | `consumer/ReturnsWidget.tsx`, `HostPage.tsx`, `day2-labs/eslint.config.js` |

## How to run

```bash
npm run api              # terminal 1 (course root): the course API (only the example widgets load data)
npm run day2 -- lab8     # terminal 2 (course root), or: cd day2-labs && npm run lab8
npm run test:lab8        # inside day2-labs/: exercise tests (they fail until you solve them)
npm run lint:lab8        # the no-deep-imports rule
```

---

## Exercise 1 — From config props to composition (15 min)

**Problem:** `src/exercises/ex1-config-to-composition/OrderPanel.tsx` has 12 config props (`showHeader`, `headerTitle`, `headerIcon`, `footerButtons[]`, `collapsible`, `startCollapsed`, …). Its toggle is a `<div onClick>`: no keyboard, no `aria-expanded`, no heading, no region name. Lint already complains.

**Students do:**
1. Replace the config props with slots: `OrderPanel.Header`, `OrderPanel.Body`, `OrderPanel.Actions` (a compound component with context).
2. Collapsing: **controlled** (`open` + `onOpenChange`) **or uncontrolled** (`defaultOpen`). Encode it in the type, so the wrong combinations don't compile.
3. Use an `<h3>` containing a `<button aria-expanded aria-controls>`. The `<section>` is labelled by the heading.
4. Update the 3 call sites in `usages.tsx`. The Archive panel becomes **controlled** by its parent.

**Done when:** `npm run test:lab8 -- ex1` passes. The tests check:
- the region is found **by its accessible name**;
- the toggle is a button with correct `aria-expanded` and `aria-controls`;
- **Enter and Space** toggle it;
- controlled mode follows `open` and calls `onOpenChange`;
- uncontrolled mode honors `defaultOpen`;
- the 3 call sites render named regions.

`ex1.type-test.tsx` checks that the old props, `open` without `onOpenChange`, and `open` + `defaultOpen` all **fail to compile**.

## Exercise 2 — Package and consume (15 min, stretch-safe)

**Problem:** in `src/exercises/ex2-package-and-consume/`:
- `ReturnsWidget` deep-imports `./panel-kit/Panel` and `./panel-kit/SearchField`;
- `panel-kit/package.json` lists `react` as a **dependency** (two copies of React risk);
- `index.ts` exports nothing;
- there is no way to focus the search from the "/" shortcut.

**Students do:**
1. In `panel-kit/index.ts`, export the components and prop types only. `cx` stays internal.
2. In `panel-kit/package.json`, move `react` and `react-dom` to `peerDependencies` and add an `exports` field.
3. Give `SearchField` a `ref` prop with `useImperativeHandle` → `{ focus, clear }` only.
4. Make `ReturnsWidget` import only from `./panel-kit`:
   - "/" (when not typing) calls `searchRef.current?.focus()`;
   - "Clear search" calls `clear()`.
5. Write `CONSUMING.md`: install, peer dependencies (and why), one usage example, what is public and what is internal.

**Done when:** `npm run test:lab8 -- ex2` passes. The tests check:
- the entry exports exactly `Panel` and `SearchField`;
- the handle's keys are exactly `focus` and `clear`;
- "/" focuses the search without typing "/";
- `package.json` has peer dependencies and `exports`;
- `CONSUMING.md` is filled in;
- **ESLint** (run through its Node API) finds no deep imports;
- `ex2.type-test.tsx` checks that the handle type is exact and that `cx` is not exported.

---

## Going further

- React: [Passing `ref` as a prop](https://react.dev/blog/2024/12/05/react-19#ref-as-a-prop) · [`useImperativeHandle`](https://react.dev/reference/react/useImperativeHandle) · [Ref callback cleanup](https://react.dev/reference/react-dom/components/common#ref-callback) · [`<Context>` as a provider](https://react.dev/reference/react/createContext#provider)
- React: [Sharing state: controlled and uncontrolled components](https://react.dev/learn/sharing-state-between-components#controlled-and-uncontrolled-components)
- [WAI-ARIA disclosure pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) · [Accordion pattern](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/) · [Node.js package `exports`](https://nodejs.org/api/packages.html#exports) · [npm `peerDependencies`](https://docs.npmjs.com/cli/v10/configuring-npm/package-json#peerdependencies)
