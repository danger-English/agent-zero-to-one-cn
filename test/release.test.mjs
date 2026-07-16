import assert from 'node:assert/strict';
import { copyFile, mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { inflateRawSync } from 'node:zlib';

const sourceRoot = path.resolve(fileURLToPath(new URL('..', import.meta.url)));

function readZipEntry(archive, wanted) {
  const end = archive.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  let offset = archive.readUInt32LE(end + 16);
  while (archive.readUInt32LE(offset) === 0x02014b50) {
    const method = archive.readUInt16LE(offset + 10);
    const size = archive.readUInt32LE(offset + 20);
    const nameLength = archive.readUInt16LE(offset + 28);
    const extraLength = archive.readUInt16LE(offset + 30);
    const commentLength = archive.readUInt16LE(offset + 32);
    const localOffset = archive.readUInt32LE(offset + 42);
    const name = archive.subarray(offset + 46, offset + 46 + nameLength).toString();
    if (name === wanted) {
      const start = localOffset + 30 + archive.readUInt16LE(localOffset + 26) + archive.readUInt16LE(localOffset + 28);
      const compressed = archive.subarray(start, start + size);
      return (method === 0 ? compressed : inflateRawSync(compressed)).toString();
    }
    offset += 46 + nameLength + extraLength + commentLength;
  }
  throw new Error(`missing ZIP entry: ${wanted}`);
}

test('release uses the working tree, preserves the real index, and rejects directories', async () => {
  const sandbox = await mkdtemp(path.join(tmpdir(), 'agent-release-test-'));
  const repo = path.join(sandbox, 'repo');
  const outputOne = path.join(sandbox, 'first.zip');
  const outputTwo = path.join(sandbox, 'second.zip');
  const files = {
    'LICENSE': 'MIT\n',
    'README.md': 'committed-looking content\n',
    'THIRD_PARTY_NOTICES.md': 'None\n',
    'ASSET_PROVENANCE.md': 'Original\n',
    'index.html': '<!doctype html><title>home</title>\n',
    'learn/index.html': '<!doctype html><title>learn</title>\n',
    'gallery/index.html': '<!doctype html><title>gallery</title>\n',
    'starter/index.html': '<!doctype html><title>starter</title>\n',
    'api/concierge.js': 'module.exports = () => {};\n',
    'api/search.js': 'module.exports = () => {};\n',
  };
  const allowlist = [...Object.keys(files), 'release-files.txt'].join('\n') + '\n';

  try {
    await mkdir(path.join(repo, 'scripts'), { recursive: true });
    for (const [name, contents] of Object.entries(files)) {
      const destination = path.join(repo, name);
      await mkdir(path.dirname(destination), { recursive: true });
      await writeFile(destination, contents);
    }
    await writeFile(path.join(repo, 'release-files.txt'), allowlist);
    await copyFile(path.join(sourceRoot, 'scripts/check-repo.mjs'), path.join(repo, 'scripts/check-repo.mjs'));
    await copyFile(path.join(sourceRoot, 'scripts/build-release.mjs'), path.join(repo, 'scripts/build-release.mjs'));
    execFileSync('git', ['init', '-q'], { cwd: repo });
    execFileSync('git', ['add', 'README.md'], { cwd: repo });
    const realIndexTree = execFileSync('git', ['write-tree'], { cwd: repo, encoding: 'utf8' }).trim();

    execFileSync(process.execPath, [path.join(repo, 'scripts/build-release.mjs'), '--output', outputOne], { cwd: repo, stdio: 'pipe' });
    await writeFile(path.join(repo, 'README.md'), 'current working-tree content\n');
    execFileSync(process.execPath, [path.join(repo, 'scripts/build-release.mjs'), '--output', outputTwo], { cwd: repo, stdio: 'pipe' });

    assert.ok((await stat(outputOne)).size > 0);
    assert.ok((await stat(outputTwo)).size > 0);
    assert.equal(readZipEntry(await readFile(outputOne), 'agent-zero-to-one-cn/README.md').trimEnd(), 'committed-looking content');
    assert.equal(readZipEntry(await readFile(outputTwo), 'agent-zero-to-one-cn/README.md').trimEnd(), 'current working-tree content');
    assert.equal(execFileSync('git', ['write-tree'], { cwd: repo, encoding: 'utf8' }).trim(), realIndexTree);

    await writeFile(path.join(repo, 'release-files.txt'), allowlist.replace('learn/index.html', 'learn'));
    const result = spawnSync(process.execPath, [path.join(repo, 'scripts/check-repo.mjs')], { cwd: repo, encoding: 'utf8' });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /entry must be a regular file: learn/);
  } finally {
    await rm(sandbox, { recursive: true, force: true });
  }
});
