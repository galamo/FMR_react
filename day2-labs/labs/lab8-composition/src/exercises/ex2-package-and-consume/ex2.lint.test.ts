// @vitest-environment node
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

const here = path.dirname(fileURLToPath(import.meta.url));
let dayRoot = here;
while (!existsSync(path.join(dayRoot, 'eslint.config.js'))) dayRoot = path.dirname(dayRoot);

describe('Ex 2 · no deep imports (npm run lint:lab8)', () => {
  const eslint = new ESLint({ cwd: dayRoot });

  it('the rule is active for this lab', async () => {
    const [result] = await eslint.lintText("import { Panel } from './panel-kit/Panel';\nexport const P = Panel;\n", {
      filePath: path.join(here, 'Probe.tsx'),
    });
    expect(result?.messages.map((m) => m.ruleId)).toContain('no-restricted-imports');
  });

  it('ReturnsWidget.tsx imports only from the public entry', async () => {
    const [result] = await eslint.lintFiles([path.join(here, 'ReturnsWidget.tsx')]);
    const deep = result?.messages.filter((m) => m.ruleId === 'no-restricted-imports') ?? [];
    expect(deep.map((m) => `${m.line}: ${m.message}`)).toEqual([]);
  });
});
