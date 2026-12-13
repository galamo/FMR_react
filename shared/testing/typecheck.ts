/**
 * Test helper: type-check files with their lab's tsconfig and return the errors.
 * Used by the Lab 3 exercises, which are graded by the compiler.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const courseRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** Type-check with the nearest tsconfig.json above the first file (the lab's own config). */
export function typecheckFiles(files: readonly string[]): string[] {
  const first = files[0] ? path.dirname(path.resolve(files[0])) : courseRoot;
  const configPath = ts.findConfigFile(first, (p) => ts.sys.fileExists(p)) ?? path.join(courseRoot, 'tsconfig.base.json');
  const configFile = ts.readConfigFile(configPath, (p) => ts.sys.readFile(p));
  const parsed = ts.parseJsonConfigFileContent(configFile.config, ts.sys, path.dirname(configPath));
  const program = ts.createProgram([...files], { ...parsed.options, noEmit: true });
  const wanted = new Set(files.map((f) => path.resolve(f)));

  return ts
    .getPreEmitDiagnostics(program)
    .filter((d) => d.file && wanted.has(path.resolve(d.file.fileName)))
    .map((d) => {
      const message = ts.flattenDiagnosticMessageText(d.messageText, '\n');
      if (!d.file || d.start === undefined) return message;
      const { line } = d.file.getLineAndCharacterOfPosition(d.start);
      return `${path.basename(d.file.fileName)}:${line + 1}  ${message}`;
    });
}
