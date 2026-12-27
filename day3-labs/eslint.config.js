import globals from 'globals';
import { base } from '../eslint.base.js';

/** Day 3 rules = the course rules. Lab-specific rules are added when the labs land. */
export default [
  ...base,
  // The HTML report of the Playwright tests (lab_testing) is generated code.
  { ignores: ['**/playwright-report/**', '**/test-results/**'] },
  // Plain browser scripts served as-is (lab_redux/public/redux-flow).
  { files: ['labs/*/public/**/*.js'], languageOptions: { sourceType: 'script', globals: globals.browser } },
  // The audio in Lab 9a is hold music, without speech to caption.
  { files: ['labs/lab9a-activity/**/*.tsx'], rules: { 'jsx-a11y/media-has-caption': 'off' } },
];
