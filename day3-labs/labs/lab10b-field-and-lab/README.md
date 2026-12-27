# Lab 10b: Field and lab data

**Day 3 · Module 10**

**Lab data** is one test visit that you control. **Field data** is what real users got.

| | Lab | Field |
|---|---|---|
| Who | one visit, on one computer | all the visits, on all devices |
| Tools | Lighthouse, DevTools | `web-vitals`, CrUX (Chrome's public data) |
| INP | no: nobody clicks. Use TBT instead | yes |
| Can you repeat it? | yes | no |
| Good for | finding the **reason** | finding the **problem** |

**p75:** sort all the visits from fast to slow. p75 is the value that covers 75% of them. An average hides the slow visits. p75 does not.

## The Lighthouse score

| Metric | Weight | Meaning |
|---|---|---|
| TBT, Total Blocking Time | 30% | the part of each long task over 50 ms, added together |
| LCP | 25% | see Lab 10a |
| CLS | 25% | see Lab 10a |
| FCP, First Contentful Paint | 10% | the first text or image |
| Speed Index | 10% | how quickly the page fills up |

Weights of Lighthouse 13. The score is a summary: work with the metrics, not with the score.

## The fields of a web-vitals metric

| Field | Meaning |
|---|---|
| `name` | `LCP`, `INP`, `CLS`, `FCP` or `TTFB` |
| `value` | the current value |
| `delta` | the change since the last report |
| `rating` | `good`, `needs-improvement` or `poor` |
| `id` | the same for one metric in one visit. A new report with the same id replaces the old one |
| `navigationType` | `navigate`, `reload`, `back-forward`, ... |
| `entries` | the browser entries behind the number |
| `attribution` | the reason. Only when you import from `web-vitals/attribution` |

## UI flows: what to click and what to watch

| You do | You see |
|---|---|
| **One lab run** | everything is green |
| **1,000 visits** | the median is good, p75 is not |
| Choose **Laptop**, then **Phone** | the problem is on phones only |
| **web-vitals live**, open the Console, click around, switch browser tab | the full metric objects. INP and CLS arrive when the page is hidden |

## How to run

```bash
npm run day3 -- lab10b     # from the course root, or: cd day3-labs && npm run lab10b
npm run test:lab10b       # inside day3-labs/: exercise tests (they fail until you solve them)
npm run typecheck:lab10b
npm run lab10b:build && npm run lab10b:preview     # a production build, for Lighthouse
```

This lab does not need the course API.

**Lighthouse:** open the preview address in an Incognito window, then DevTools, Lighthouse, Analyze. Or in a terminal:

```bash
npx lighthouse http://localhost:4173 --only-categories=performance --view
```

Always measure a production build: the development build is bigger and slower.

---

## Exercise 1: p75 report

**File:** `src/exercises/ex1-p75-report/report.ts`

**Students do:** write `p75()`, then `reportByDevice()`: one row for each device, with p75 of the three metrics, and `passes` only when all three are good.

**Done when:** `npm run test:lab10b -- ex1` passes. Then answer: which device and metric would you fix first?

## Exercise 2: Send the metrics

**File:** `src/exercises/ex2-send-the-metrics/reporter.ts`

**Problem:** every change is sent alone, so one visit sends many messages.

**Students do:** keep the last value of each `id`, and send everything together when the page becomes hidden.

**Done when:** `npm run test:lab10b -- ex2` passes.

---

## Going further

- [Why lab and field data can be different](https://web.dev/articles/lab-and-field-data-differences)
- [Lighthouse performance scoring](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring)
