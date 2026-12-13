# Lab 20 — Lazy loading and error boundaries

**React.lazy, Suspense, a feature boundary, data Suspense with use()**

Source plan: `plan/plans_examples/example-plans/12-*.md`

## What this example shows

| Route | What you see |
|---|---|
| **Without → No boundary** | Static import; "Crash details" takes the whole page down (shown as a full-page fallback standing in for a white screen). |
| **With → lazy + Suspense + ErrorBoundary** | The panel is its own chunk, "Details failed." stays local with a Retry, click errors use try/catch, and the data line uses `use()` in its own Suspense. |
| **Flow → How it runs** | Show + crash in both versions; what boundaries do not catch. |

## Key concepts in the code

| Concept | Where |
|---|---|
| Lazy + boundary | `src/WithBoundaries.tsx` |
| Boundary class | `src/ErrorBoundary.tsx` |
| Lazy chunk | `src/DetailsPanel.tsx` |
| Data Suspense | `src/DataText.tsx` → `GET /api/details` |

**Overlap / notes:** Lab 6 (lazy, Suspense, use()).

## How to run

```bash
npm run api          # in another terminal: this lab calls /api/*
npm run lab20
npm run typecheck:lab20
npm run lint:lab20
```
