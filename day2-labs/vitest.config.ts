import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config';

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      setupFiles: ['../shared/testing/setup.ts'],
      include: ['**/*.test.{ts,tsx}'],
      css: false,
      // The type-check tests start a TypeScript program; give them room.
      testTimeout: 20_000,
    },
  }),
);
