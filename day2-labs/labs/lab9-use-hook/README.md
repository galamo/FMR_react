# Lab 9 · React `use()` with an insurance API

Start a real HTTP request before the reader renders, then pass the same promise to a React 19 client component. The Express API serves a fictional home insurance policy (premium, deductible, coverage limit, and renewal date); no real account or credentials are required.

## Run it

From the course root, after `npm install`:

```bash
# Terminal 1
npm run api

# Terminal 2
npm run day2 -- lab9
```

## Try it

1. **Open the lab.** The app starts `GET /api/finance/insurance` before calling `createRoot().render()`. The page and controls appear immediately. The details area shows a spinner while the API waits 2.5 seconds, then displays the policy.
2. **Change the API delay, then click Reload details.** In DevTools → Network, compare **No added delay** and **5 seconds**. The selector applies to the next request: it sends `x-sim-latency` and the API's existing `setTimeout` delays the response. There is no client-side loading timer.
3. **Click Preload only.** Check Network: the request starts even though the details component isn't mounted. Click **Show details** while the request is pending to see the spinner. Repeat, but wait for the Network response before showing the details: there is no remaining HTTP wait or second request.
4. **Click Simulate server error**, then **Retry**. The API returns a delayed HTTP 500. The Error Boundary shows a message; Retry creates a fresh promise and resets the boundary.

## What React does

- **Pending promise:** `use(policy)` suspends that render. The nearest `<Suspense>` shows its fallback; the page outside the boundary stays interactive.
- **Fulfilled promise:** React retries the suspended render, and `use(policy)` returns the data. The details UI commits only once the data is available. The component function may already have run during a suspended render.
- **Rejected promise:** `use(policy)` throws to the nearest Error Boundary.

Use this pattern when data is required for a section to render and you can start a **stable promise** ahead of time, such as during bootstrap, in a router loader, or when the user is likely to navigate. A mount Effect cannot start the request until after the first commit. Starting it earlier can overlap the network wait with other work; `use()` does not make the API faster, start a request, or cache a response. Avoid `use(axios.get(...))` or `use(promise.then(...))` in render: both create a new promise on every attempt.

Use an Effect for synchronizing with an external system after commit; use a server-state library such as TanStack Query (Lab 6) when you need shared caching, invalidation, or background refetching. This lab is a Vite client app: Express sends JSON over HTTP, and Axios creates the promise in the browser. A React Server Components framework can also pass a server-created promise to a Client Component; a plain JSON endpoint does not transport promises.

## Follow the code

- [`src/main.tsx`](src/main.tsx) starts the first request before React renders, without awaiting it.
- [`src/insuranceApi.ts`](src/insuranceApi.ts) starts later Axios requests from user events and returns the data promise.
- [`src/InsuranceDemo.tsx`](src/InsuranceDemo.tsx) keeps the promise stable and owns the loading and error boundaries.
- [`src/InsuranceDetails.tsx`](src/InsuranceDetails.tsx) reads the promise via `use()`.
- [`api/routes.ts`](../../../api/routes.ts) sets the delay; [`api/app.ts`](../../../api/app.ts) applies the server-side `setTimeout`.

Run the lab checks with `npm run day2 -- test:lab9`, `npm run day2 -- typecheck:lab9`, and `npm run day2 -- lint:lab9`.
