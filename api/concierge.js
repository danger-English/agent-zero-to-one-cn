// Deterministic requirement-to-Skill matcher.
// Responses contain upstream metadata only; third-party files are never proxied.

const MAX_BODY_BYTES = 16 * 1024;
const MAX_QUERY_CHARS = 500;

const SKILL_INDEX = [
  { id: 'xlsx', repo: 'anthropics/skills', path: 'skills/xlsx', desc: '处理 Excel 表格、数据和图表', keywords: ['excel', '表格', 'xlsx', '数据处理', '电子表格'] },
  { id: 'pdf', repo: 'anthropics/skills', path: 'skills/pdf', desc: '读取、创建和处理 PDF', keywords: ['pdf', '提取', '文档', '阅读', 'ocr', '表单'] },
  { id: 'pptx', repo: 'anthropics/skills', path: 'skills/pptx', desc: '创建、编辑和检查演示文稿', keywords: ['ppt', 'pptx', '演示', '幻灯片', '做ppt'] },
  { id: 'docx', repo: 'anthropics/skills', path: 'skills/docx', desc: '创建、编辑和检查 Word 文档', keywords: ['word', 'docx', '文档', '写作', '报告'] },
  { id: 'frontend-design', repo: 'anthropics/skills', path: 'skills/frontend-design', desc: '设计和实现前端界面', keywords: ['前端', '设计', 'ui', '界面', '网页', 'css'] },
  { id: 'webapp-testing', repo: 'anthropics/skills', path: 'skills/webapp-testing', desc: '使用浏览器自动化测试 Web 应用', keywords: ['测试', 'test', 'e2e', 'playwright', '自动化测试'] },
  { id: 'claude-api', repo: 'anthropics/skills', path: 'skills/claude-api', desc: '使用 Claude API 和官方 SDK', keywords: ['claude', 'api', 'sdk', '大模型', '接口'] },
  { id: 'react-best-practices', repo: 'vercel-labs/agent-skills', path: 'skills/react-best-practices', desc: 'React 与 Next.js 工程实践', keywords: ['react', 'next', 'javascript', '组件', '性能'] },
  { id: 'web-design-guidelines', repo: 'vercel-labs/agent-skills', path: 'skills/web-design-guidelines', desc: '网页设计和无障碍检查', keywords: ['设计', 'ui', 'ux', '网页', '无障碍'] },
  { id: 'azure-deploy', repo: 'microsoft/azure-skills', path: 'skills/azure-deploy', desc: '部署并验证 Azure 工作负载', keywords: ['azure', '微软云', '部署', '云服务'] },
  { id: 'docker-expert', repo: 'sickn33/antigravity-awesome-skills', path: 'skills/docker-expert', desc: 'Dockerfile、镜像和容器编排', keywords: ['docker', '容器', '镜像', '运维'] },
  { id: 'code-review-excellence', repo: 'sickn33/antigravity-awesome-skills', path: 'skills/code-review-excellence', desc: '组织高质量代码审查', keywords: ['代码审查', 'code review', 'review', '质量'] },
];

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

function matchSkill(query) {
  const normalized = query.toLowerCase();
  let best = null;
  let bestScore = 0;

  for (const skill of SKILL_INDEX) {
    let score = normalized.includes(skill.id) ? 3 : 0;
    for (const keyword of skill.keywords) {
      if (normalized.includes(keyword)) score += 2;
    }
    if (score > bestScore) {
      best = skill;
      bestScore = score;
    }
  }

  return bestScore > 0 ? best : null;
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

  const matched = matchSkill(query);
  if (!matched) {
    return res.status(404).json({
      error: '没有找到匹配的 Skill，换个描述试试',
      suggestions: ['做 PPT', '处理 PDF', '写 Word 文档', '部署网站'],
    });
  }

  return res.status(200).json({
    skill: matched.id,
    name: matched.id,
    desc: matched.desc,
    sourceUrl: `https://github.com/${matched.repo}/tree/main/${matched.path}`,
    installCmd: `npx skills add ${matched.repo} --skill ${matched.id}`,
    note: '安装前请查看并遵守上游许可证',
  });
};
