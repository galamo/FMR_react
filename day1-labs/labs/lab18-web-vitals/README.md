# Lab 18 — Core Web Vitals

**LCP, INP and CLS measured in the page with web-vitals**

Source plan: `plan/plans_examples/example-plans/10-*.md`

## What this example shows

| Route | What you see |
|---|---|
| **Without → Layout shift + slow input** | On Users, a tall banner is inserted above the list 700 ms after the rows render (CLS ≈ 0.12 vs ≈ 0 in With) and every row does extra work per render (INP). |
| **With → Reserved space, cheap input** | Skeletons and a fixed summary slot hold the layout; rows do no extra work. |
| **Flow → How it runs** | How a metric travels from the browser to the Home list; the Users page in both versions. |

## Key concepts in the code

| Concept | Where |
|---|---|
| Reporting | `src/reportWebVitals.ts` (onCLS, onINP, onLCP, onFCP, onTTFB) |
| Live list | `src/pages/Home.tsx` |
| Slow vs fast page | `src/pages/Users.tsx` |
| Router | `src/VitalsApp.tsx` |

**Overlap / notes:** Lab 7/8 (input responsiveness). The Without page causes CLS on purpose; the router is a HashRouter with a basename.

## How to run

```bash
npm run api          # in another terminal: this lab calls /api/*
npm run lab18
npm run typecheck:lab18
npm run lint:lab18
```
