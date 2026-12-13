/**
 * The Express app: turns the route table into real HTTP endpoints.
 *
 * For each request it:
 *  1. picks a delay (route default, or the client's `x-sim-latency` header),
 *  2. waits, and stops waiting if the client disconnects (AbortController in the browser),
 *  3. answers JSON, or a JSON error `{ error }` with the right status code.
 */
import express, { type Request, type Response } from 'express';
import { errorBody, HttpError, resolveDelay, shouldFail, SIM_HEADERS, type Route } from './http';
import { routes } from './routes';

export interface AppOptions {
  /** Print one line per request (on by default). */
  log?: boolean;
}

export function createApp({ log = true }: AppOptions = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());

  // Allow calls from any Vite port (the labs normally go through the Vite proxy, so this is a fallback).
  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', `content-type, ${SIM_HEADERS.latency}, ${SIM_HEADERS.failureRate}, ${SIM_HEADERS.fail}`);
    if (req.method === 'OPTIONS') {
      res.sendStatus(204);
      return;
    }
    next();
  });

  for (const route of routes) {
    if (route.method === 'POST') app.post(route.path, (req, res) => handle(route, req, res, log));
    else if (route.method === 'PATCH') app.patch(route.path, (req, res) => handle(route, req, res, log));
    else app.get(route.path, (req, res) => handle(route, req, res, log));
  }

  app.use('/api', (req, res) => {
    res.status(404).json({ error: `404 Not Found: ${req.originalUrl}` });
  });

  return app;
}

function handle(route: Route, req: Request, res: Response, log: boolean) {
  const url = new URL(req.originalUrl, 'http://localhost');
  const delayMs = resolveDelay(route, (name) => req.get(name), url.searchParams);
  const started = Date.now();
  const line = (outcome: string) => {
    if (log) console.log(`${req.method} ${url.pathname}${url.search} · ${delayMs} ms · ${outcome}`);
  };

  const timer = setTimeout(async () => {
    if (shouldFail((name) => req.get(name))) {
      res.status(500).json({ error: `${req.method} ${url.pathname} failed (simulated server error)` });
      line('500 simulated failure');
      return;
    }
    try {
      const params = Object.fromEntries(Object.entries(req.params).map(([k, v]) => [k, String(v)]));
      const body: unknown = await route.handle({ params, query: url.searchParams, body: req.body as unknown, delayMs });
      if (res.writableEnded) return;
      res.status(route.status ?? 200).json(body);
      line(String(route.status ?? 200));
    } catch (error) {
      if (res.writableEnded) return;
      const status = error instanceof HttpError ? error.status : 500;
      res.status(status).json(errorBody(error));
      line(String(status));
    }
  }, delayMs);

  // The browser aborted (AbortController) or closed the tab: stop the work.
  res.on('close', () => {
    if (!res.writableFinished) {
      clearTimeout(timer);
      line(`aborted by the client after ${Date.now() - started} ms`);
    }
  });
}
