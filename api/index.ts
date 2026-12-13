/**
 * Lab API server.   npm run api   (or  npm run api:watch  while editing the server)
 *
 * Every lab's Vite dev server proxies /api → http://localhost:4000 (see vite.config.ts).
 */
import { createApp } from './app';
import { routes } from './routes';

const port = Number(process.env.API_PORT ?? 4000);

createApp()
  .listen(port, () => {
    console.log(`ShopOps lab API listening on http://localhost:${port}`);
    for (const route of routes) console.log(`  ${route.method} ${route.path}`);
    console.log('Leave this terminal open, and start a lab in another one: npm run lab1');
  })
  .on('error', (error: NodeJS.ErrnoException) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${port} is already in use. Is the API already running in another terminal?`);
      process.exit(1);
    }
    throw error;
  });
