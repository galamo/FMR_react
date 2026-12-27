import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import rsc from '@vitejs/plugin-rsc';
import { defineConfig } from 'vite';

const file = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const apiTarget = `http://localhost:${process.env.API_PORT ?? 4000}`;
const proxy = { '/api': { target: apiTarget, changeOrigin: true } };

// This lab has its own config, because Server Components need a server.
// The plugin builds the same source three times, once for each place the code can run.
export default defineConfig({
  root: file('.'),
  // Its own cache, so this lab can run at the same time as the others.
  cacheDir: file('../../node_modules/.vite-lab9d'),
  plugins: [
    rsc({
      entries: {
        rsc: file('./src/framework/entry.rsc.tsx'), //         runs Server Components
        ssr: file('./src/framework/entry.ssr.tsx'), //         turns the result into HTML
        client: file('./src/framework/entry.browser.tsx'), //  hydrates in the browser
      },
    }),
    react(),
  ],
  resolve: { alias: { '@shared': file('../../../shared') } },
  server: { open: '/', proxy, fs: { allow: [file('../../..')] } },
  preview: { proxy },
});
