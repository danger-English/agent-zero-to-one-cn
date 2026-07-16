import { access, lstat, readFile, readdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ignoredDirectories = new Set(['.git', '.vercel', 'node_modules']);
const errors = [];
const forbiddenFile = /(?:^|\/)(?:\.env(?:\..*)?|config\.env)$|\.(?:exe|msi|msix|appx|appxbundle|dmg|pkg|deb|rpm|apk|dll|dylib|so|bin|zip|7z|rar|tar|tgz|gz|bz2|xz|iso|pem|p12|pfx|key)$/i;
const privatePath = /(?:^|\/)(?:private|internal|verification|backup|archive|私有|私密|内部|验证包|备份)(?:\/|$)/i;

async function walk(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (ignoredDirectories.has(entry.name)) continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(fullPath));
    else files.push(fullPath);
  }
  return files;
}

const relative = file => path.relative(root, file).replaceAll('\\', '/');
const isExternal = reference => /^(?:[a-z]+:|\/\/|#)/i.test(reference);

async function checkLocalLinks(htmlFiles) {
  let checked = 0;
  const pattern = /\b(?:href|src)=["']([^"']+)["']/gi;
  for (const file of htmlFiles) {
    const source = await readFile(file, 'utf8');
    for (const match of source.matchAll(pattern)) {
      const reference = match[1].trim();
      if (!reference || reference.includes('${') || isExternal(reference)) continue;
      let clean = reference.split(/[?#]/, 1)[0];
      try { clean = decodeURIComponent(clean); } catch { /* keep original */ }
      const target = clean.startsWith('/') ? path.join(root, clean.slice(1)) : path.resolve(path.dirname(file), clean);
      if (!target.startsWith(root + path.sep) && target !== root) errors.push(`${relative(file)}: local reference escapes repository: ${reference}`);
      else { checked += 1; try { await access(target); } catch { errors.push(`${relative(file)}: missing local reference: ${reference}`); } }
    }
  }
  return checked;
}

function checkJavaScript(files) {
  for (const file of files.filter(file => /\.(?:c?js|mjs)$/.test(file))) {
    try { execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' }); }
    catch (error) { errors.push(`${relative(file)}: JavaScript syntax error\n${String(error.stderr || error.message)}`); }
  }
}

async function checkInlineScripts(htmlFiles) {
  const pattern = /<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  for (const file of htmlFiles) {
    const source = await readFile(file, 'utf8');
    let number = 0;
    for (const match of source.matchAll(pattern)) {
      number += 1;
      try { new Function(match[1]); } catch (error) { errors.push(`${relative(file)}: inline script ${number} syntax error\n${error.message}`); }
    }
  }
}

async function checkPublicationSafety(files, htmlFiles) {
  for (const file of files) {
    const name = relative(file);
    if (forbiddenFile.test(name)) errors.push(`${name}: forbidden executable, archive, environment, or secret-key file`);
    if (privatePath.test(name)) errors.push(`${name}: private or verification path is not publishable`);
  }
  const textFiles = files.filter(file => /\.(?:html|css|md|txt|json|ya?ml|c?js|mjs)$/i.test(file));
  const emailPattern = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
  for (const file of textFiles) {
    const source = await readFile(file, 'utf8');
    const emails = source.match(emailPattern) || [];
    if (emails.some(value => !/@example\.(?:com|org|net)$/i.test(value))) errors.push(`${relative(file)}: contains a non-example email address`);
    if (/\bwxid_[a-z0-9_-]{5,}\b/i.test(source)) errors.push(`${relative(file)}: contains a WeChat identifier`);
    if (/\b[A-Z]:[\\/]+Users[\\/]+[^\\/\s"'<>]+/i.test(source) || /\b[A-Z]:[\\/]+(?:Users[\\/]+[^\\/\s"'<>]+[\\/]+)?OneDrive(?:\s*-\s*[^\\/\r\n"'<>]+)?[\\/]+/i.test(source)) errors.push(`${relative(file)}: contains a Windows user or OneDrive path`);
    if (/\b(?:sk-[A-Za-z0-9_-]{16,}|gh[pousr]_[A-Za-z0-9]{20,}|AKIA[A-Z0-9]{16})\b|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(source)) errors.push(`${relative(file)}: contains a credential-like value`);
    if (/^[ \t]*(?:export[ \t]+)?[A-Z0-9_]*(?:API_?KEY|TOKEN|SECRET|PASSWORD|PRIVATE_?KEY)[A-Z0-9_]*[ \t]*[:=][ \t]*["']?[A-Za-z0-9_+/=-]{16,}/im.test(source)) errors.push(`${relative(file)}: contains an assigned secret`);
    if (/\bdata:(?:image|audio|video|application|font|text)\//i.test(source)) errors.push(`${relative(file)}: contains an embedded data URI`);
  }
  const blockedGuidance = /(?:temporary|disposable)\s+(?:phone|number|sms)|sms\s+(?:activation|verification)\s+service|临时(?:号码|手机号)|接码(?:平台|服务)|虚拟(?:信用)?卡|(?:代理|proxy)[-\s]*节点|科学上网|翻墙|VPN\s*(?:下载|安装|节点|配置)|dangerously-skip-permissions|pan\.baidu\.com|(?:微信|WeChat)(?:号|ID|联系)|(?:充值|代充)(?:教程|服务|入口)/i;
  for (const file of htmlFiles) if (blockedGuidance.test(await readFile(file, 'utf8'))) errors.push(`${relative(file)}: contains blocked publication guidance`);
  if (files.some(file => relative(file).startsWith('skills/'))) errors.push('skills/: third-party Skill mirrors are not allowed');
  for (const apiFile of ['api/concierge.js', 'api/search.js']) {
    const source = await readFile(path.join(root, apiFile), 'utf8');
    if (/downloadAndZip|JSZip|toString\(['"]base64['"]\)/.test(source)) errors.push(`${apiFile}: must not repackage third-party repositories`);
  }
}

async function checkReleaseAllowlist() {
  const required = ['LICENSE', 'README.md', 'THIRD_PARTY_NOTICES.md', 'ASSET_PROVENANCE.md', 'index.html', 'learn/index.html', 'gallery/index.html', 'starter/index.html'];
  const source = await readFile(path.join(root, 'release-files.txt'), 'utf8');
  const entries = source.split(/\r?\n/).map(line => line.trim()).filter(line => line && !line.startsWith('#'));
  if (new Set(entries).size !== entries.length) errors.push('release-files.txt: duplicate entries');
  for (const item of required) if (!entries.includes(item)) errors.push(`release-files.txt: missing required entry ${item}`);
  for (const item of entries) {
    if (path.isAbsolute(item) || item.includes('..') || item.includes('*') || item.includes('\\') || forbiddenFile.test(item) || privatePath.test(item)) { errors.push(`release-files.txt: unsafe entry ${item}`); continue; }
    const target = path.resolve(root, item);
    if (!target.startsWith(root + path.sep)) { errors.push(`release-files.txt: entry escapes repository: ${item}`); continue; }
    try {
      if (!(await lstat(target)).isFile()) errors.push(`release-files.txt: entry must be a regular file: ${item}`);
    } catch {
      errors.push(`release-files.txt: missing entry ${item}`);
    }
  }
  return entries.length;
}

const files = await walk(root);
const htmlFiles = files.filter(file => file.endsWith('.html'));
const checkedLinks = await checkLocalLinks(htmlFiles);
checkJavaScript(files);
await checkInlineScripts(htmlFiles);
await checkPublicationSafety(files, htmlFiles);
const releaseEntries = await checkReleaseAllowlist();

if (errors.length) {
  console.error('check-repo: failed');
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log(`check-repo: ok (${htmlFiles.length} HTML, ${checkedLinks} local references, ${releaseEntries} release entries)`);
