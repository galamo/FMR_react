import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The course root (FMR_react/): labs import ../../../shared, outside this project.
const courseRoot = fileURLToPath(new URL('..', import.meta.url));

// The course API (Express, ../api → `npm run api`). Every lab calls /api/*; Vite forwards it.
const apiTarget = `http://localhost:${process.env.API_PORT ?? 4000}`;
const proxy = { '/api': { target: apiTarget, changeOrigin: true } };

// One config for every lab. The lab is chosen by the CLI root:
//   vite labs/lab1-react-alignment --config vite.config.ts   (= npm run lab1)
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@shared': fileURLToPath(new URL('../shared', import.meta.url)),
    },
  },
  server: {
    open: true,
    fs: { allow: [courseRoot] },
    proxy,
  },
  preview: { proxy },
});
