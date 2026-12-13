# Lab 21 — List to details with React Router

**Routes, Route, Link and a URL parameter**

Source plan: `plan/plans_examples/example-plans/13-*.md`

## What this example shows

| Route | What you see |
|---|---|
| **Without → Plain links** | `<a href>` + a hand-parsed query string: every click reloads the document, so the scratch note and load time reset. |
| **With → React Router** | `<Link>`, `<Routes>`, `/country/:countryId` and `useParams()`. The scratch note survives; unknown ids show "Not found". |
| **Flow → How it runs** | A click with `<a>` vs `<Link>`; matching a dynamic segment. |

## Key concepts in the code

| Concept | Where |
|---|---|
| Router + routes | `src/with/RouterApp.tsx` |
| Links | `src/with/CountryList.tsx` |
| Params | `src/with/CountryDetail.tsx` |
| Without | `src/without/ReloadApp.tsx` |

**Overlap / notes:** none of labs 1–8. HashRouter with basename instead of the plan's BrowserRouter.

## How to run

```bash
npm run lab21
npm run typecheck:lab21
npm run lint:lab21
```
