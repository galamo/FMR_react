import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { usersApiPlugin } from './server/usersApiPlugin';

const file = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// This lab has its own config, because its small users API runs inside the dev server.
// You do not need the course API (npm run api) here.
export default defineConfig(({ mode }) => ({
  root: file('.'),
  cacheDir: file('../../node_modules/.vite-lab_testing'),
  plugins: [react(), usersApiPlugin()],
  resolve: { alias: { '@shared': file('../../../shared') } },
  // Playwright starts the app with --mode e2e and opens its own browser.
  server: { open: mode !== 'e2e', fs: { allow: [file('../../..')] } },
}));
