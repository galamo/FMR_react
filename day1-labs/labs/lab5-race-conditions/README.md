# Lab 5 — Race conditions in data fetching

**Product reports with filters: the stale-response bug and the `isMounted` fix**

## What this example shows

A reports dashboard (KPIs, three bar charts, a report table and the product list) driven by two filters: **type** and **price range**, applied with an **Apply** button. It calls the lab API (`GET /api/reports/products`, client in `src/api/reportApi.ts`). The Express server answers after a **random 2–5 s**, so a request sent first can come back last. You can watch the requests overlap in DevTools → Network.

| Route | What you see |
|---|---|
| **Without → Reports: stale data bug** | `useProductReportBuggy`: every response calls `setReport`. A late response overwrites a newer one. The red banner and red rows show that the data no longer matches the filters. |
| **With → Reports: isMounted fix** | `useProductReportFixed`: a `let isMounted = true` per Effect run, set to `false` in cleanup. Late responses are ignored. |
| **Flow → How it runs** | Animated, step-by-step flow of both versions, plus the unmount case. |

Click **⚡ Demo the race** on either page: it applies `audio` (forced to 4.8 s) and then `cables ≤ $100` (2.1 s). Or press Apply several times quickly with different filters. The **request log** shows every request, its delay, and what the component did with the response.

```mermaid
sequenceDiagram
  participant U as User
  participant E as Effect
  participant S as API (2–5 s)
  U->>E: Apply A
  E->>S: fetch(A)  4.8 s
  U->>E: Apply B (cleanup of A runs: isMounted₁ = false)
  E->>S: fetch(B)  2.1 s
  S-->>E: B → setReport(B) ✓
  S-->>E: A → buggy: setReport(A) ✗ · fixed: ignored ✓
```

## Key concepts in the code

| Concept | Where |
|---|---|
| Real HTTP call to `GET /api/reports/products` (the server waits a random 2–5 s) + request log store | `src/api/reportApi.ts`, `api/domain/reports.ts` |
| The bug: no guard | `src/hooks/useProductReportBuggy.ts` |
| The fix: `isMounted` flag set to `false` in cleanup | `src/hooks/useProductReportFixed.ts` |
| Draft filters vs applied filters (Apply button) | `src/components/ReportsDashboard.tsx` |
| Detecting the mismatch (`report.filters` vs applied filters) | `ReportsDashboard.tsx` → `status` |
| Flow diagrams | `src/flow.ts` (rendered by `shared/ui/FlowDiagram.tsx`) |

> The flag is traditionally called `isMounted`, but it really means "is this Effect run still the current one?". Each run gets its own variable through the closure. `AbortController` (Lab 4) does the same job and also cancels the request.

## How to run

```bash
npm run lab5
npm run typecheck:lab5
npm run lint:lab5
```

> **Needs the lab API.** Start it first in a second terminal: `npm run api` (see [`api/README.md`](../../../api/README.md)). The tests don't need it.
