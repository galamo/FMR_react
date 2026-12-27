#!/usr/bin/env node
/**
 * Publish one lab's exercise solutions.
 *
 *   npm run publish:labN                      verify, un-ignore, commit
 *   npm run publish:labN -- --push            ...and push
 *   npm run publish:labN -- --dry-run         show what would happen, change nothing
 *   npm run publish:labN -- --no-verify       skip running the solution tests
 *
 * Steps:
 *   1. Run the lab's solution tests (stop if they fail).
 *   2. Remove the "# solutions:labN" block from .gitignore.
 *   3. git add + git commit ONLY .gitignore and the lab's solutions folder
 *      (anything else you have staged stays staged and is not committed).
 */
import { execFileSync, execSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const LABS = {
  lab9a: 'lab9a-activity',
  lab9b: 'lab9b-use-effect-event',
  lab9c: 'lab9c-view-transition',
  lab9d: 'lab9d-server-components',
  lab10a: 'lab10a-core-web-vitals',
  lab10b: 'lab10b-field-and-lab',
  lab10c: 'lab10c-devtools-profiler',
  lab10d: 'lab10d-profiler-component',
  lab10e: 'lab10e-performance-monitor',
  lab10f: 'lab10f-performance-tracks',
  lab10g: 'lab10g-find-the-bottleneck',
  lab10h: 'lab10h-measure-again',
  lab_testing: 'lab_testing',
};

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const labKey = args.find((a) => !a.startsWith('--'));
const push = args.includes('--push');
const dryRun = args.includes('--dry-run');
const skipVerify = args.includes('--no-verify');

function fail(message) {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}

function git(...gitArgs) {
  return execFileSync('git', gitArgs, { cwd: root, encoding: 'utf8' }).trim();
}

if (!labKey || !(labKey in LABS)) {
  fail(`Usage: node scripts/publish-solutions.mjs <${Object.keys(LABS).join('|')}> [--push] [--dry-run] [--no-verify]`);
}

const solutionsDir = `labs/${LABS[labKey]}/solutions`;
const gitignorePath = path.join(root, '.gitignore');
const marker = `# solutions:${labKey}`;

if (!existsSync(path.join(root, solutionsDir))) {
  fail(`${solutionsDir} does not exist on this machine, so there is nothing to publish.`);
}

try {
  git('rev-parse', '--is-inside-work-tree');
} catch {
  fail('This folder is not inside a git repository.');
}

// 1. Find the block in .gitignore
const original = readFileSync(gitignorePath, 'utf8');
const lines = original.split('\n');
const markerIndex = lines.findIndex((line) => line.trim() === marker);

if (markerIndex === -1) {
  const tracked = git('ls-files', solutionsDir);
  fail(
    tracked
      ? `${labKey} solutions are already published (they are tracked by git).`
      : `Could not find "${marker}" in .gitignore. Add it back above "${solutionsDir}/" and retry.`,
  );
}

const pathLine = lines[markerIndex + 1]?.trim().replace(/\/$/, '');
if (pathLine !== solutionsDir) {
  fail(`Expected "${solutionsDir}/" on the line after "${marker}" in .gitignore, found "${lines[markerIndex + 1] ?? ''}".`);
}

console.log(`\n▶ Publishing ${labKey} solutions (${solutionsDir})`);

// 2. Verify
if (skipVerify) {
  console.log('  • Skipping solution tests (--no-verify)');
} else {
  console.log('  • Running solution tests…\n');
  try {
    execSync(`npx vitest run --dir ${solutionsDir}`, { cwd: root, stdio: 'inherit' });
  } catch {
    fail(`Solution tests failed. Nothing was changed. Fix them or rerun with --no-verify.`);
  }
}

if (dryRun) {
  console.log(`\n  [dry run] Would remove these lines from .gitignore:\n    ${lines[markerIndex]}\n    ${lines[markerIndex + 1]}`);
  console.log(`  [dry run] Would commit: .gitignore, ${solutionsDir}/`);
  console.log(push ? '  [dry run] Would push to the current upstream.\n' : '');
  process.exit(0);
}

// 3. Un-ignore
const updated = [...lines.slice(0, markerIndex), ...lines.slice(markerIndex + 2)].join('\n');
writeFileSync(gitignorePath, updated);

try {
  // `git check-ignore -q` exits 0 when the path is ignored and 1 when it is not.
  let stillIgnored = true;
  try {
    git('check-ignore', '-q', `${solutionsDir}/`);
  } catch {
    stillIgnored = false;
  }
  if (stillIgnored) {
    throw new Error(`${solutionsDir} is still ignored by another .gitignore rule (run "git check-ignore -v ${solutionsDir}/").`);
  }

  // 4. Commit only these two paths
  git('add', '--', '.gitignore', solutionsDir);
  const message = `Publish ${labKey} solutions`;
  git('commit', '-m', message, '-m', `Adds ${solutionsDir}/ and removes it from .gitignore.`, '--', '.gitignore', solutionsDir);
  const sha = git('rev-parse', '--short', 'HEAD');
  console.log(`\n✔ Committed ${sha} "${message}"`);

  if (push) {
    console.log('  • Pushing…');
    execFileSync('git', ['push'], { cwd: root, stdio: 'inherit' });
    console.log('✔ Pushed');
  } else {
    console.log('  Run "git push" when you want students to see it (or use --push next time).');
  }
  console.log('');
} catch (error) {
  writeFileSync(gitignorePath, original);
  fail(`${error instanceof Error ? error.message : String(error)}\n  .gitignore was restored.`);
}
