import pluginQuery from '@tanstack/eslint-plugin-query';
import { base } from '../eslint.base.js';

/** Day 2 rules = course rules + TanStack Query rules + Lab 8's public-entry rule. */
export default [
  ...base,
  // exhaustive-deps for query keys, stable QueryClient, no rest destructuring of query results…
  ...pluginQuery.configs['flat/recommended'],
  {
    // Lab 8: a consumer may import the panel kit only through its public entry (panel-kit/index.ts).
    files: ['labs/lab8-composition/**/*.{ts,tsx}'],
    ignores: ['**/panel-kit/**', '**/*.test.{ts,tsx}', '**/*.type-test.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['**/panel-kit/*'], message: 'Import from the public entry "panel-kit" only, not its internal files.' }] },
      ],
    },
  },
];
