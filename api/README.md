# Course API (Node.js + Express)

One real HTTP API for every day's labs (`day1-labs/`, `day2-labs/`, `day3-labs/`, …). It lives at the course root, outside the lab projects. Each lab's Vite dev server forwards `/api/*` requests to this server, so you see them in **DevTools → Network**.

## Prerequisites

- **Node.js 20 or newer** (`node -v`)
- `npm install` **once, at the course root** (`FMR_react/`). It is an npm workspace: it installs the API (Express, `tsx`) and every day's labs into one `node_modules`
- Port **4000** free (or pick another one, see below)

## Run it

Use two terminals at the course root:

```bash
# terminal 1: the API. Leave it running all day.
npm run api            # http://localhost:4000, one log line per request
npm run api:watch      # same, restarts when you edit api/*

# terminal 2: any lab of any day
npm run day1 -- lab4
npm run day2 -- lab5
npm run day3 -- lab9
```

Inside a day folder, `npm run api` works too (it forwards to the root).

Most labs that need the API show a red **"The lab API is not running"** banner when it's unavailable. Day 2 Lab 9 shows a retry message in its Error Boundary.

Use another port with `API_PORT=4100 npm run api` and `API_PORT=4100 npm run day1 -- lab4`. Vite reads the same variable for its proxy. Day 3 uses the same API: `npm run day3 -- harness`.

## Endpoints

| Endpoint | Used by | Default delay |
|---|---|---|
| `GET /api/health` | the "API not running" banner | 0 |
| `GET /api/orders` · `?q=ada` | Labs 3, 4 | 100–1200 ms |
| `GET /api/orders/:id` | Lab 4 | 100–1200 ms |
| `GET /api/products` · `?q=cable` | Lab 4 | 100–1200 ms |
| `GET /api/customers` · `/api/customers/:id` | Labs 1, 3 | 100–1200 ms |
| `GET /api/tasks` | – | 100–1200 ms |
| `GET /api/broken` | Lab 3: valid JSON in the wrong shape | 100–1200 ms |
| `GET /api/reports/products?category&minPrice&maxPrice&requestId` | Lab 5 | **2–5 s** |
| `GET /api/sales/summary?region` · `/api/sales/top-products?region` | Lab 6 | 1.2–1.5 s |
| `GET /api/users` · `GET /api/posts` | Lab 12 | 800 ms |
| `GET /api/notes?query=all\|slow\|empty\|broken` | Lab 14 (`slow` 2 s, `broken` → 500, `empty` → `[]`) | 400 ms |
| `POST /api/title` `{ title }` | Lab 15 (`fail` → 500 "Save failed") | 600 ms |
| `POST /api/likes` `{ text }` | Lab 15 (201; `nope` or empty → 422) | 800 ms |
| `GET /api/user` | Lab 15 | 500 ms |
| `GET /api/catalog/products` · `POST /api/catalog/products` `{ name }` | Lab 17 (201; blank name → 400) | 300 ms |
| `GET /api/catalog/page` | Lab 17: HTML rendered with `react-dom/server` | 300 ms |
| `GET /api/vitals/users` | Lab 18 (30 users with long bios) | 2.2 s |
| `GET /api/details` | Lab 20 | 700 ms |
| **Day 2** · `GET /api/t/:tenantId/orders` · `?status=` | Day 2 labs 5–6 (tenants `acme`, `globex`) | 300–800 ms |
| `PATCH /api/t/:tenantId/orders/:id` `{ status }` | Day 2 labs 5–6 | 600 ms |
| `GET /api/t/:tenantId/products` · `?category=` | Day 2 lab 6 (Globex has no audio products) | 300–800 ms |
| `PATCH /api/t/:tenantId/products/:sku` `{ name, priceCents }` | Day 2 lab 7 (422 + `fieldErrors`) | 600 ms |
| `POST /api/t/:tenantId/products/:sku/restock` `{ quantity }` | Day 2 lab 6 | 600 ms |
| `PATCH /api/customers/:id` `{ name, email, tier }` | Day 2 lab 7 (422 + `fieldErrors`) | 700 ms |
| `GET /api/orders/:id/notes` · `POST` `{ text }` | Day 2 lab 7 | 400 / 900 ms |
| `POST /api/__reset` | "Reset data" buttons: reseed the in-memory data | 0 |
| `GET /api/finance/insurance` | Day 2 lab 9: fictional home policy read with `use()` | 2.5 s |

Errors come back as JSON `{ "error": "..." }` with a real status code: 400 for a bad query, 404 for an unknown id or route, 422 `{ error, fieldErrors }` for invalid input, 500 for a simulated failure.

### Shaping the network (for demos)

The API accepts these headers. In labs using `shared/api.ts`, `configureApi(...)` and the Lab 4 latency slider set them for you. Lab 9 sends them directly with Axios.

| Header | Effect |
|---|---|
| `x-sim-latency: 1500` | wait exactly 1500 ms before answering |
| `x-sim-failure-rate: 0.3` | 30 % of requests fail with a 500 |
| `x-sim-fail: 1` | this request fails with a 500 (`failNext('PATCH /orders/:id')` in the client) |

If the browser aborts a request (`AbortController`), the server stops waiting and logs `aborted by the client`.

```bash
curl "http://localhost:4000/api/orders?q=ada"
curl -H "x-sim-latency: 3000" "http://localhost:4000/api/sales/summary?region=north"
curl -H "x-sim-latency: 5000" "http://localhost:4000/api/finance/insurance"
```

## Files

```
api/
  index.ts           starts Express on API_PORT (default 4000)
  app.ts             Express app: delay, abort, JSON errors, request log
  routes.ts          every endpoint in one table ← add new endpoints here
  http.ts            HttpError, delay/failure headers, path matching
  db.ts              the mutable in-memory data for Day 2 writes (POST /api/__reset reseeds it)
  domain/            Day 1: reports (Lab 5), sales (Lab 6), syllabus (labs 12–20), catalog.tsx (Lab 17)
                     Day 2: day2.ts (tenants, orders, products, customers, notes)
  inProcessFetch.ts  the same routes as a `fetch` function, for tests
  package.json       npm workspace "@fmr/api": start / watch / typecheck
shared/
  api.ts             shared client for most labs (`api.*`, `getJson`, `configureApi`)
  contracts/         request/response types shared by server and client
  data/              the seed data (orders, products, customers, tasks)
```

## Tests

Tests do **not** need the server. `shared/testing/setup.ts` (every day's Vitest setup file) replaces `fetch` with `inProcessFetch`, which runs the same `routes.ts` handlers inside Vitest. The delay is a plain `setTimeout` there, so `vi.useFakeTimers()` can control it.
