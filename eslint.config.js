// Lints the course-wide code: the API server and the shared folder (`npm run lint` at the root).
// Each day folder has its own eslint.config.js for its labs.
import globals from 'globals';
import { base } from './eslint.base.js';

export default [...base, { files: ['api/**/*.{ts,tsx}'], languageOptions: { globals: globals.node } }];
