import { defineConfig, mergeConfig, type ViteUserConfig } from 'vitest/config';
import viteConfig from './vite.config';

export default defineConfig((env) => {
  const resolved = typeof viteConfig === 'function' ? viteConfig(env) : viteConfig;

  return mergeConfig(
    resolved as ViteUserConfig,
    defineConfig({
      test: {
        environment: 'jsdom',
        setupFiles: ['../shared/testing/setup.ts'],
        include: ['**/*.test.{ts,tsx}'],
        css: false,
        // The type-check tests start a TypeScript program; give them room.
        testTimeout: 20_000,
        // Lab content is added later; empty runs should still succeed.
        passWithNoTests: true,
      },
    }),
  );
});
