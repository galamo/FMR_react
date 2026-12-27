import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const file = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// Runs the unit and the integration tests. Playwright runs the e2e tests (playwright.config.ts).
export default defineConfig({
  root: file('.'),
  cacheDir: file('../../node_modules/.vite-lab_testing-unit'),
  plugins: [react()],
  resolve: { alias: { '@shared': file('../../../shared') } },
  test: {
    // jsdom is a fake browser that runs inside Node: fast, but it does not draw anything.
    environment: 'jsdom',
    setupFiles: ['./tests/support/setup.ts'],
    css: false,
    // One project per kind of test, so each kind can run alone: vitest --project unit
    projects: [
      { extends: true, test: { name: 'unit', include: ['tests/2-unit/**/*.test.{ts,tsx}'] } },
      { extends: true, test: { name: 'integration', include: ['tests/3-integration/**/*.test.tsx'] } },
      { extends: true, test: { name: 'exercises', include: ['src/exercises/**/*.test.tsx'] } },
    ],
    coverage: {
      provider: 'v8',
      // Every file of the app counts, also a file that no test imports.
      include: ['src/app/**/*.{ts,tsx}'],
      reporter: [['text', { skipFull: false }], 'html'],
      reportsDirectory: './coverage',
      // The command fails when coverage drops below these numbers.
      thresholds: { statements: 100, branches: 100, functions: 100, lines: 100 },
    },
  },
});
