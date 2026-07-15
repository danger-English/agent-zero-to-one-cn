// Search public GitHub metadata for upstream Agent Skills.
// The endpoint never downloads, proxies, or repackages third-party files.

const MAX_BODY_BYTES = 16 * 1024;
const MAX_QUERY_CHARS = 500;
const REQUEST_TIMEOUT_MS = 8000;

const KNOWN_SKILL_REPOS = [
  'anthropics/skills',
  'vercel-labs/agent-skills',
  'microsoft/azure-skills',
  'sickn33/antigravity-awesome-skills',
  'obra/superpowers',
];

const ZH_EN = {
  '数据管理': 'data management', '数据处理': 'data processing', '数据分析': 'data analysis',
  '做PPT': 'ppt presentation', '做幻灯片': 'presentation slides', 'PPT': 'ppt',
  '写文档': 'document writing', '写报告': 'report writing', '文档': 'document',
  '做表格': 'excel spreadsheet', '电子表格': 'spreadsheet', '表格': 'excel',
  '前端': 'frontend', '网页': 'web', '网站': 'website', '界面': 'ui interface',
  '设计': 'design', '用户体验': 'ux', '部署': 'deploy', '运维': 'devops',
  '容器': 'container docker', '测试': 'test', '代码审查': 'code review',
  '代码质量': 'code quality', '安全': 'security', '数据库': 'database',
  '图片': 'image', '视频': 'video', '音频': 'audio', '翻译': 'translation',
  '知识库': 'knowledge base', '邮件': 'email', '简历': 'resume',
};

function requestError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

async function readJson(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;

  if (typeof req.body === 'string' || Buffer.isBuffer(req.body)) {
    const raw = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : req.body;
    if (Buffer.byteLength(raw) > MAX_BODY_BYTES) throw requestError('Request body too large', 413);
    try { return raw.trim() ? JSON.parse(raw) : {}; }
    catch { throw requestError('Invalid JSON', 400); }
  }

  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;
    if (size > MAX_BODY_BYTES) throw requestError('Request body too large', 413);
    chunks.push(buffer);
  }

  const raw = Buffer.concat(chunks).toString('utf8');
  try { return raw.trim() ? JSON.parse(raw) : {}; }
  catch { throw requestError('Invalid JSON', 400); }
}

function translateQuery(query) {
  for (const [zh, en] of Object.entries(ZH_EN)) {
    if (query.includes(zh)) return en;
  }
  return query;
}

function safeSearchTerm(query) {
  return translateQuery(query)
    .replace(/[^\p{L}\p{N}_. -]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
}

async function fetchGitHub(url, headers) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(url, { headers, signal: controller.signal });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function searchRepositories(term, headers) {
  const query = `${term} agent skill`;
  const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&per_page=5`;
  let data = await fetchGitHub(url, headers);
  if (!data && headers.Authorization) {
    const anonymousHeaders = { ...headers };
    delete anonymousHeaders.Authorization;
    data = await fetchGitHub(url, anonymousHeaders);
  }

  return (data?.items || []).map(repository => ({
    id: repository.name,
    name: repository.name,
    repo: repository.full_name,
    path: null,
    desc: repository.description || '',
    stars: repository.stargazers_count,
    sourceUrl: repository.html_url,
    installCmd: null,
    resultType: 'repository',
  }));
}

async function searchGitHub(query, token) {
  const headers = {
    'User-Agent': 'skill-upstream-search',
    'Accept': 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const term = safeSearchTerm(query);
  if (!term) return [];

  const repoFilter = KNOWN_SKILL_REPOS.map(repo => `repo:${repo}`).join(' ');
  const url = `https://api.github.com/search/code?q=${encodeURIComponent(`${term} ${repoFilter}`)}&per_page=10`;
  const data = await fetchGitHub(url, headers);
  if (!data?.items?.length) return searchRepositories(term, headers);

  const seen = new Set();
  const results = [];
  for (const item of data.items) {
    if (!/(^|\/)SKILL\.md$/i.test(item.path)) continue;

    const repo = item.repository.full_name;
    const skillPath = item.path.replace(/\/?SKILL\.md$/i, '');
    const skill = skillPath.split('/').filter(Boolean).pop() || item.repository.name;
    const key = `${repo}/${skillPath}`;
    if (seen.has(key)) continue;
    seen.add(key);

    results.push({
      id: skill,
      name: skill,
      repo,
      path: skillPath || null,
      desc: item.repository.description || '',
      sourceUrl: item.html_url,
      installCmd: skillPath.startsWith('skills/')
        ? `npx skills add ${repo} --skill ${skill}`
        : `npx skills add ${repo}`,
      resultType: 'skill',
    });
  }

  return results.length ? results : searchRepositories(term, headers);
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  let payload;
  try {
    payload = await readJson(req);
  } catch (error) {
    return res.status(error.statusCode || 400).json({ error: error.message });
  }

  const query = typeof payload.query === 'string' ? payload.query.trim() : '';
  if (!query) return res.status(400).json({ error: 'Missing query' });
  if (query.length > MAX_QUERY_CHARS) return res.status(400).json({ error: 'Query is too long' });

  const results = await searchGitHub(query, process.env.GITHUB_TOKEN);
  return res.status(200).json({
    query,
    results,
    total: results.length,
    message: results.length
      ? `找到 ${results.length} 个公开上游结果`
      : '未找到匹配结果，请尝试其他关键词',
  });
};
