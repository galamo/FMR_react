import { fileURLToPath } from 'node:url';
import { defineConfig, devices } from '@playwright/test';

const file = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const port = 5199;
const chrome = devices['Desktop Chrome'];

export default defineConfig({
  testMatch: '**/*.spec.ts',
  outputDir: './test-results',
  reporter: [['list'], ['html', { outputFolder: './playwright-report', open: 'never' }]],
  // All tests share one server and its data, so they run one after another.
  workers: 1,
  // test.only is for your machine. In CI it would hide the other tests.
  forbidOnly: Boolean(process.env.CI),
  use: {
    baseURL: `http://localhost:${port}`,
    // When a test fails, keep a recording of every step.
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'e2e', testDir: './tests/4-e2e', use: chrome },
    // The same tests in a window you can watch, with a pause after every action.
    { name: 'show', testDir: './tests/4-e2e', use: { ...chrome, headless: false, launchOptions: { slowMo: 700 } } },
    { name: 'exercises', testDir: './src/exercises', use: chrome },
    { name: 'solutions', testDir: './solutions', use: chrome },
  ],
  // Playwright starts the app before the tests and stops it after them.
  webServer: {
    command: `npx vite --config labs/lab_testing/vite.config.ts --port ${port} --strictPort --mode e2e`,
    cwd: file('../..'),
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
  },
});
