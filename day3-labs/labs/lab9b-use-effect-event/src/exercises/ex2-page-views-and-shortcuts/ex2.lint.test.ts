// @vitest-environment node
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import { expect, it } from 'vitest';

const here = path.dirname(fileURLToPath(import.meta.url));
let dayRoot = here;
while (!existsSync(path.join(dayRoot, 'eslint.config.js'))) dayRoot = path.dirname(dayRoot);

it('Ex 2 · follows the rules of Hooks (npm run lint:lab9b)', async () => {
  const eslint = new ESLint({ cwd: dayRoot });
  const results = await eslint.lintFiles([path.join(here, 'ProductPage.tsx'), path.join(here, 'useShortcut.ts')]);
  const problems = results.flatMap((result) => result.messages.map((m) => `${path.basename(result.filePath)}:${m.line} ${m.message.split('\n')[0]}`));
  expect(problems).toEqual([]);
});
