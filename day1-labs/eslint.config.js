import { base as courseBase } from '../eslint.base.js';

/** Day 1 rules = course rules + Lab 3's exercise rule. `eslint.legacy.config.js` reuses this. */
export const base = [
  ...courseBase,
  {
    // Lab 3, Exercise 2 rule: no `any`, no `as`. Validate unknown data with guards instead.
    files: ['labs/lab3-typescript-apis/**/ex2-*/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
    },
  },
];

export default [
  ...base,
  // The legacy widget breaks the rules on purpose. Run `npm run lint:legacy` to see the errors.
  { ignores: ['**/legacy/**'] },
];
