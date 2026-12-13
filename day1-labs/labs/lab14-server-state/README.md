# Lab 14 — Server state without a cache library

**One owner for loading, error, empty and data**

Source plan: `plan/plans_examples/example-plans/06-*.md`

## What this example shows

| Route | What you see |
|---|---|
| **Without → Copied server data** | The response is copied into local state and loading/error are hand-managed; slow answers can land on the wrong query. |
| **With → One owner** | `useNotes(query)` owns the request (abort + keyed result) and the panel renders loading / error / empty / data from it. The commit log shows each state change. |
| **Flow → How it runs** | Switching query mid-request: what is aborted and what is shown. |

## Key concepts in the code

| Concept | Where |
|---|---|
| Server-state hook | `src/useNotes.ts` |
| Render rules | `src/NotesPanel.tsx` |
| API calls | `src/api.ts` → `GET /api/notes?query=` |

**Overlap / notes:** Lab 5 (race conditions) and Lab 4 (fetching in effects).

## How to run

```bash
npm run api          # in another terminal: this lab calls /api/*
npm run lab14
npm run typecheck:lab14
npm run lint:lab14
```
