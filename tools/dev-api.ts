import { execFileSync, spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const tsc = require.resolve('typescript/bin/tsc');
const directory = resolve(import.meta.dirname, '../apps/api');
// Compile once before starting Node so a clean checkout has an entry point.
execFileSync(process.execPath, [tsc, '-p', 'tsconfig.build.json'], {
  cwd: directory,
  stdio: 'inherit',
});
const options = { cwd: directory, stdio: 'inherit' as const };
const children = [
  spawn(
    process.execPath,
    [tsc, '-p', 'tsconfig.build.json', '--watch', '--preserveWatchOutput'],
    options,
  ),
  spawn(process.execPath, ['--watch', 'dist/main.js'], options),
];
let stopping = false;
function stop(code: number): void {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill('SIGTERM');
  process.exitCode = code;
}
process.once('SIGINT', () => stop(0));
process.once('SIGTERM', () => stop(0));
for (const child of children) {
  child.once('error', () => stop(1));
  child.once('exit', (code) => stop(code ?? 0));
}
