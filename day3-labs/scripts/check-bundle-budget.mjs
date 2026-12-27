#!/usr/bin/env node
/**
 * Check one lab's production bundle against its budget.json.
 *
 *   npm run build:labN && npm run budget:labN
 *
 * Reads dist from the lab folder (Vite's default outDir) and the Vite manifest.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const LABS = {};

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const labKey = process.argv[2];

function fail(message) {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}

if (!labKey || !(labKey in LABS)) {
  fail(`Usage: node scripts/check-bundle-budget.mjs <${Object.keys(LABS).join('|')}>`);
}

const labDir = path.join(root, 'labs', LABS[labKey]);
const budgetPath = path.join(labDir, 'budget.json');
const distDir = path.join(labDir, 'dist');
const manifestPath = path.join(distDir, '.vite', 'manifest.json');

if (!existsSync(labDir)) fail(`${labDir} does not exist yet.`);
if (!existsSync(budgetPath)) fail(`${budgetPath} is missing. Add it when Lab 12 content lands.`);
if (!existsSync(manifestPath)) fail(`No production build found. Run npm run build:${labKey} first.`);

const budget = JSON.parse(readFileSync(budgetPath, 'utf8'));
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));

function gzipKb(filePath) {
  return gzipSync(readFileSync(filePath)).length / 1024;
}

const jsFiles = readdirSync(path.join(distDir, 'assets'), { recursive: true })
  .map((name) => path.join(distDir, 'assets', String(name)))
  .filter((file) => file.endsWith('.js') && statSync(file).isFile());

const entry = Object.values(manifest).find((item) => item && typeof item === 'object' && item.isEntry);
if (!entry || typeof entry !== 'object' || !('file' in entry)) {
  fail('Could not find the entry chunk in the Vite manifest.');
}

const entryFile = path.join(distDir, String(entry.file));
const initialKb = gzipKb(entryFile);
const limitKb = Number(budget.initialJsGzipKb);

console.log(`Initial JS: ${initialKb.toFixed(1)} KB gzip (budget ${limitKb} KB)`);
console.log(`JS files in dist: ${jsFiles.length}`);

if (Number.isFinite(limitKb) && initialKb > limitKb) {
  fail(`Initial JS is over budget (${initialKb.toFixed(1)} > ${limitKb} KB gzip).`);
}

console.log('\n✔ Bundle is within budget.\n');
