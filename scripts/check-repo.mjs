import { access, readFile, readdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ignoredDirectories = new Set(['.git', '.vercel', 'node_modules']);
const errors = [];

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.isDirectory() && ignoredDirectories.has(entry.name)) continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(fullPath));
    else files.push(fullPath);
  }
  return files;
}

function relative(file) {
  return path.relative(root, file).replaceAll('\\', '/');
}

function isExternal(reference) {
  return /^(?:[a-z]+:|\/\/|#)/i.test(reference);
}

async function checkLocalLinks(htmlFiles) {
  let checked = 0;
  const attributePattern = /\b(?:href|src)=["']([^"']+)["']/gi;
  for (const file of htmlFiles) {
    const source = await readFile(file, 'utf8');
    for (const match of source.matchAll(attributePattern)) {
      const reference = match[1].trim();
      if (!reference || reference.includes('${') || isExternal(reference)) continue;
      let clean = reference.split(/[?#]/, 1)[0];
      try { clean = decodeURIComponent(clean); } catch { /* keep original */ }
      const target = clean.startsWith('/')
        ? path.join(root, clean.slice(1))
        : path.resolve(path.dirname(file), clean);
      if (!target.startsWith(root + path.sep) && target !== root) {
        errors.push(relative(file) + ': local reference escapes repository: ' + reference);
        continue;
      }
      checked += 1;
      try {
        await access(target);
      } catch {
        errors.push(relative(file) + ': missing local reference: ' + reference);
      }
    }
  }
  return checked;
}

function checkJavaScript(files) {
  for (const file of files.filter(file => /\.(?:c?js|mjs)$/.test(file))) {
    try {
      execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
    } catch (error) {
      errors.push(relative(file) + ': JavaScript syntax error\n' + String(error.stderr || error.message));
    }
  }
}

async function checkInlineScripts(htmlFiles) {
  const scriptPattern = /<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  for (const file of htmlFiles) {
    const source = await readFile(file, 'utf8');
    let scriptNumber = 0;
    for (const match of source.matchAll(scriptPattern)) {
      scriptNumber += 1;
      try {
        new Function(match[1]);
      } catch (error) {
        errors.push(relative(file) + ': inline script ' + scriptNumber + ' syntax error\n' + error.message);
      }
    }
  }
}

async function checkPolicyBoundaries(files) {
  const blockedText = /科学上网|Clash|机场|虚拟信用卡|虚拟卡|Not available in your region|dangerously-skip-permissions|pan\.baidu\.com|支付成功|实际支付流程已集成|下载[^<\n]{0,30}zip/i;
  const textFiles = files.filter(file => file.endsWith('.html'));
  for (const file of textFiles) {
    const source = await readFile(file, 'utf8');
    if (blockedText.test(source)) errors.push(relative(file) + ': contains blocked publication guidance or payment claim');
  }

  if (files.some(file => relative(file).startsWith('skills/'))) {
    errors.push('skills/: third-party Skill mirrors are not allowed');
  }
  for (const file of files.filter(file => file.toLowerCase().endsWith('.zip'))) {
    errors.push(relative(file) + ': ZIP bundles are not allowed in the repository');
  }

  for (const apiFile of ['api/concierge.js', 'api/search.js']) {
    const source = await readFile(path.join(root, apiFile), 'utf8');
    if (/downloadAndZip|JSZip|toString\(['"]base64['"]\)/.test(source)) {
      errors.push(apiFile + ': must not repackage third-party repositories');
    }
  }
}

const files = await walk(root);
const htmlFiles = files.filter(file => file.endsWith('.html'));
const checkedLinks = await checkLocalLinks(htmlFiles);
checkJavaScript(files);
await checkInlineScripts(htmlFiles);
await checkPolicyBoundaries(files);

if (errors.length) {
  console.error('check-repo: failed');
  for (const error of errors) console.error('- ' + error);
  process.exit(1);
}

const javaScriptCount = files.filter(file => /\.(?:c?js|mjs)$/.test(file)).length;
console.log('check-repo: ok (' + htmlFiles.length + ' HTML, ' + javaScriptCount + ' JavaScript, ' + checkedLinks + ' local references)');
