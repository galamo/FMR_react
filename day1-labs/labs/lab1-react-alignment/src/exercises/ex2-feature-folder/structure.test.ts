// @vitest-environment node
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

const here = path.dirname(fileURLToPath(import.meta.url));
const feature = path.join(here, 'features', 'invoices');

describe('Ex 2 · feature folder: structure and lint', () => {
  it('has features/invoices/{components,hooks,types.ts}', () => {
    expect(existsSync(path.join(feature, 'types.ts')), 'features/invoices/types.ts').toBe(true);

    const components = existsSync(path.join(feature, 'components'))
      ? readdirSync(path.join(feature, 'components')).filter((f) => f.endsWith('.tsx'))
      : [];
    expect(components.length, 'at least 3 component files in features/invoices/components').toBeGreaterThanOrEqual(3);

    const hooks = existsSync(path.join(feature, 'hooks'))
      ? readdirSync(path.join(feature, 'hooks')).filter((f) => /^use[A-Z].*\.tsx?$/.test(f))
      : [];
    expect(hooks.length, 'at least 1 useXxx hook file in features/invoices/hooks').toBeGreaterThanOrEqual(1);
  });

  it('has zero react-hooks/rules-of-hooks errors', async () => {
    let repoRoot = here;
    while (!existsSync(path.join(repoRoot, 'eslint.config.js'))) repoRoot = path.dirname(repoRoot);
    const eslint = new ESLint({ cwd: repoRoot });
    const results = await eslint.lintFiles([path.join(here, '**/*.{ts,tsx}')]);
    const hookErrors = results.flatMap((r) =>
      r.messages
        .filter((m) => m.ruleId === 'react-hooks/rules-of-hooks')
        .map((m) => `${path.relative(here, r.filePath)}:${m.line}  ${m.message}`),
    );
    expect(hookErrors).toEqual([]);
  }, 30_000);
});
