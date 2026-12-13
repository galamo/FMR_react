# Lab 17 — Server Components (simulated)

**Server-rendered UI, client islands, server functions**

Source plan: `plan/plans_examples/example-plans/09-*.md`

## What this example shows

| Route | What you see |
|---|---|
| **Without → Client fetch** | A client component fetches products in `useEffect`: empty first HTML, "Loading…", then a second request. |
| **With → Server-rendered list** | The list is rendered to HTML by `ProductListServer` inside the API (`react-dom/server`), a `LikeButton` client island keeps its state, and a form calls the "server function" then revalidates. |
| **Flow → How it runs** | Page load in both models; a server function + revalidate. |

## Key concepts in the code

| Concept | Where |
|---|---|
| Server-rendered component | `api/domain/catalog.tsx` |
| Page + revalidate | `src/ServerPage.tsx` |
| Server function | `src/server-side/catalog.ts` |
| Client island | `src/client/LikeButton.tsx` |

**Overlap / notes:** none directly. **Simulation:** the plan asks for Next.js; real RSC needs a framework bundler, so this lab shows the same flow through the Express API.

## How to run

```bash
npm run api          # in another terminal: this lab calls /api/*
npm run lab17
npm run typecheck:lab17
npm run lint:lab17
```
