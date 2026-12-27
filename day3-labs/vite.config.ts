import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';
import { defineConfig, type PluginOption } from 'vite';

// The course root (FMR_react/): labs import ../../../shared, outside this project.
const courseRoot = fileURLToPath(new URL('..', import.meta.url));

// The course API (Express, ../api → `npm run api`). Every lab calls /api/*; Vite forwards it.
const apiTarget = `http://localhost:${process.env.API_PORT ?? 4000}`;
const proxy = { '/api': { target: apiTarget, changeOrigin: true } };

// One config for every lab and for the harness. The root is chosen by the CLI:
//   vite harness --config vite.config.ts   (= npm run harness)
// --mode compiler  turns on React Compiler
// --mode analyze   writes a bundle treemap
// --mode profiling a production build where <Profiler> works (Lab 10e)
export default defineConfig(({ mode }) => {
  const plugins: PluginOption[] = [
    react(
      mode === 'compiler'
        ? { babel: { plugins: [['babel-plugin-react-compiler', {}]] } }
        : {},
    ),
  ];

  if (mode === 'analyze') {
    plugins.push(
      visualizer({
        filename: 'stats.html',
        gzipSize: true,
        open: true,
      }),
    );
  }

  return {
    plugins,
    resolve: {
      alias: {
        '@shared': fileURLToPath(new URL('../shared', import.meta.url)),
        ...(mode === 'profiling' ? { 'react-dom/client': 'react-dom/profiling' } : {}),
      },
    },
    server: {
      open: true,
      fs: { allow: [courseRoot] },
      proxy,
    },
    preview: { proxy },
    build: {
      manifest: true,
    },
  };
});
