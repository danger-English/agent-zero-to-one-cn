import { mkdir, mkdtemp, readFile, rename, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const outputFlag = args.indexOf('--output');
if (outputFlag >= 0 && !args[outputFlag + 1]) throw new Error('--output requires a path');
const knownArgs = new Set(['--dry-run', '--output', ...(outputFlag >= 0 ? [args[outputFlag + 1]] : [])]);
for (const arg of args) if (!knownArgs.has(arg)) throw new Error(`unknown argument: ${arg}`);
const output = path.resolve(outputFlag >= 0 ? args[outputFlag + 1] : path.join(tmpdir(), 'agent-zero-to-one-cn.zip'));

execFileSync(process.execPath, [path.join(root, 'scripts/check-repo.mjs')], { cwd: root, stdio: 'inherit' });
const entries = (await readFile(path.join(root, 'release-files.txt'), 'utf8'))
  .split(/\r?\n/)
  .map(line => line.trim())
  .filter(line => line && !line.startsWith('#'));
if (dryRun) {
  console.log(`release: dry run ok (${entries.length} allowlisted files)`);
  process.exit(0);
}

const outputDirectory = path.dirname(output);
await mkdir(outputDirectory, { recursive: true });
const temporaryDirectory = await mkdtemp(path.join(outputDirectory, '.agent-zero-to-one-cn-'));
const temporaryOutput = path.join(temporaryDirectory, 'release.zip');
const gitEnvironment = { ...process.env, GIT_INDEX_FILE: path.join(temporaryDirectory, 'index') };

try {
  execFileSync('git', ['read-tree', '--empty'], { cwd: root, env: gitEnvironment, stdio: 'pipe' });
  execFileSync('git', ['add', '-f', '--', ...entries], { cwd: root, env: gitEnvironment, stdio: 'pipe' });
  const tree = execFileSync('git', ['write-tree'], { cwd: root, env: gitEnvironment, encoding: 'utf8' }).trim();
  execFileSync('git', ['archive', '--format=zip', `--output=${temporaryOutput}`, '--prefix=agent-zero-to-one-cn/', tree], { cwd: root, env: gitEnvironment, stdio: 'pipe' });
  await rename(temporaryOutput, output);
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}

console.log(`release: wrote ${output}`);
