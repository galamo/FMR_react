# Lab 10a: Core Web Vitals

**Day 3 · Module 10**

Three numbers that describe what the user feels while a page loads and works.

| Metric | Full name | The question | Good | Poor |
|---|---|---|---|---|
| **LCP** | Largest Contentful Paint | When is the biggest image or text visible? | up to 2.5 s | over 4 s |
| **INP** | Interaction to Next Paint | How long from a click to the next picture on the screen? | up to 200 ms | over 500 ms |
| **CLS** | Cumulative Layout Shift | How much does the page jump? (no unit) | up to 0.1 | over 0.25 |

Between the two limits the rating is `needs-improvement`. The limits are checked at p75: see Lab 10b.

## Every field in the panel

`web-vitals/attribution` gives the number **and** the reason.

| Metric | Field | Meaning | If it is long |
|---|---|---|---|
| LCP | `target` | the element that was the biggest | |
| | `timeToFirstByte` | until the first byte of the HTML | server, redirects, cache |
| | `resourceLoadDelay` | until the browser starts to download the image | the image was found late |
| | `resourceLoadDuration` | the download | the image is too big |
| | `elementRenderDelay` | from the download until it is painted | JavaScript or CSS blocks the paint |
| INP | `interactionTarget` | the element that was clicked | |
| | `interactionType` | `pointer` or `keyboard` | |
| | `inputDelay` | until your handler starts | other work is running |
| | `processingDuration` | all the event handlers | the handler does too much |
| | `presentationDelay` | until the next frame is on the screen | too much to render, lay out or paint |
| CLS | `largestShiftTarget` | the first element that moved in the biggest jump | |
| | `largestShiftValue` | the score of that jump | part of the screen that moved x how far it moved |
| | `largestShiftTime` | when it happened | |

```mermaid
flowchart LR
  C["Click"] --> I["inputDelay"] --> P["processingDuration"] --> D["presentationDelay"] --> S["The user sees it"]
```

**Good to know**
- INP counts clicks, taps and keys. It does not count scroll or hover.
- INP is (almost) the slowest interaction of the whole visit, so one slow button is enough.
- A shift in the 500 ms after a click does not count for CLS: the user expected it.
- LCP stops at the first interaction, so do not click while you measure it.

## UI flows: what to click and what to watch

| You do | You see |
|---|---|
| **LCP: late image**, press “Reload and measure again” | `resourceLoadDelay` is over 1500 ms. The download itself is short |
| **LCP: early image**, reload | the same image, with almost no delay |
| **INP: slow buttons**, button 2 twice | `processingDuration` about 400 ms |
| Reload, button 3 twice | `presentationDelay` is the long one |
| Reload, start the background work, click button 1 a few times | `inputDelay` is the long one |
| **INP: small pieces**, Export | the same work, and INP stays good |
| **CLS: page jumps**, reload and wait | about 0.1 to 0.2, depending on your window |
| **CLS: kept space**, reload and wait | 0 |

> The INP value can appear one click later. The values belong to the page load, so reload before you compare.

## How to run

```bash
npm run day3 -- lab10a     # from the course root, or: cd day3-labs && npm run lab10a
npm run test:lab10a       # inside day3-labs/: exercise tests (they fail until you solve them)
npm run typecheck:lab10a
```

This lab does not need the course API.

---

## Exercise 1: Read the metric

**File:** `src/exercises/ex1-read-the-metric/metrics.ts`

**Students do:**
1. Fill in the limits of the three metrics.
2. `rate()`: good, needs-improvement or poor.
3. `slowestPart()`: which part of an interaction took the most time.

**Done when:** `npm run test:lab10a -- ex1` passes. The tests check values exactly on the limits.

## Exercise 2: Product page

**File:** `src/exercises/ex2-product-page/ProductPage.tsx`

**Problem:** the main image is lazy, no image has a size, and the promo pushes the page down.

**Students do:** give the main image a high priority, give every image a size, load the related images lazily, and keep a place for the promo.

**Done when:** `npm run test:lab10a -- ex2` passes. Then reload the exercise page and check LCP and CLS in the panel.

---

## Going further

- [LCP](https://web.dev/articles/lcp) · [INP](https://web.dev/articles/inp) · [CLS](https://web.dev/articles/cls)
- [web-vitals](https://github.com/GoogleChrome/web-vitals)
