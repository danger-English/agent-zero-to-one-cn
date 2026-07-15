// Curated upstream Skill index. No third-party files are mirrored in this repository.
var SKILLS_DATA = {
  "version": "2.0",
  "updated": "2026-07-15",
  "skills": [
    {
      "id": "xlsx",
      "name": "xlsx",
      "category": "文档办公",
      "sourceLabel": "Anthropic",
      "keywords": ["excel", "表格", "xlsx", "数据处理", "电子表格", "办公"],
      "zhDesc": "创建、编辑和分析 Excel 工作簿。",
      "url": "https://github.com/anthropics/skills/tree/main/skills/xlsx",
      "installCmd": "npx skills add anthropics/skills --skill xlsx"
    },
    {
      "id": "pdf",
      "name": "pdf",
      "category": "文档办公",
      "sourceLabel": "Anthropic",
      "keywords": ["pdf", "提取", "文档", "阅读", "ocr", "表单"],
      "zhDesc": "读取、创建和处理 PDF 文档。",
      "url": "https://github.com/anthropics/skills/tree/main/skills/pdf",
      "installCmd": "npx skills add anthropics/skills --skill pdf"
    },
    {
      "id": "pptx",
      "name": "pptx",
      "category": "文档办公",
      "sourceLabel": "Anthropic",
      "keywords": ["ppt", "pptx", "演示", "幻灯片", "presentation", "做PPT"],
      "zhDesc": "创建、编辑和检查 PowerPoint 演示文稿。",
      "url": "https://github.com/anthropics/skills/tree/main/skills/pptx",
      "installCmd": "npx skills add anthropics/skills --skill pptx"
    },
    {
      "id": "docx",
      "name": "docx",
      "category": "文档办公",
      "sourceLabel": "Anthropic",
      "keywords": ["word", "docx", "文档", "写作", "报告", "排版"],
      "zhDesc": "创建、编辑和检查 Word 文档。",
      "url": "https://github.com/anthropics/skills/tree/main/skills/docx",
      "installCmd": "npx skills add anthropics/skills --skill docx"
    },
    {
      "id": "frontend-design",
      "name": "frontend-design",
      "category": "前端开发",
      "sourceLabel": "Anthropic",
      "keywords": ["前端", "设计", "ui", "界面", "网页", "css"],
      "zhDesc": "构建具有明确视觉方向的前端界面。",
      "url": "https://github.com/anthropics/skills/tree/main/skills/frontend-design",
      "installCmd": "npx skills add anthropics/skills --skill frontend-design"
    },
    {
      "id": "react-best-practices",
      "name": "react-best-practices",
      "category": "前端开发",
      "sourceLabel": "Vercel",
      "keywords": ["react", "next", "前端", "javascript", "性能", "组件"],
      "zhDesc": "React 与 Next.js 性能和工程实践。",
      "url": "https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices",
      "installCmd": "npx skills add vercel-labs/agent-skills --skill react-best-practices"
    },
    {
      "id": "web-design-guidelines",
      "name": "web-design-guidelines",
      "category": "前端开发",
      "sourceLabel": "Vercel",
      "keywords": ["设计", "ui", "ux", "网页", "界面", "无障碍"],
      "zhDesc": "检查网页界面和无障碍实现。",
      "url": "https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines",
      "installCmd": "npx skills add vercel-labs/agent-skills --skill web-design-guidelines"
    },
    {
      "id": "webapp-testing",
      "name": "webapp-testing",
      "category": "测试",
      "sourceLabel": "Anthropic",
      "keywords": ["测试", "test", "e2e", "网页", "playwright", "自动化"],
      "zhDesc": "使用浏览器自动化检查本地 Web 应用。",
      "url": "https://github.com/anthropics/skills/tree/main/skills/webapp-testing",
      "installCmd": "npx skills add anthropics/skills --skill webapp-testing"
    },
    {
      "id": "azure-deploy",
      "name": "azure-deploy",
      "category": "部署运维",
      "sourceLabel": "Microsoft",
      "keywords": ["azure", "微软云", "部署", "云服务", "devops"],
      "zhDesc": "规划、部署并验证 Azure 工作负载。",
      "url": "https://github.com/microsoft/azure-skills/tree/main/skills/azure-deploy",
      "installCmd": "npx skills add microsoft/azure-skills --skill azure-deploy"
    },
    {
      "id": "docker-expert",
      "name": "docker-expert",
      "category": "部署运维",
      "sourceLabel": "Community",
      "keywords": ["docker", "容器", "部署", "运维", "镜像"],
      "zhDesc": "Dockerfile、镜像和容器编排实践。",
      "url": "https://github.com/sickn33/antigravity-awesome-skills/tree/main/skills/docker-expert",
      "installCmd": "npx skills add sickn33/antigravity-awesome-skills --skill docker-expert"
    },
    {
      "id": "code-review-excellence",
      "name": "code-review-excellence",
      "category": "代码质量",
      "sourceLabel": "Community",
      "keywords": ["代码审查", "review", "质量", "检查", "code"],
      "zhDesc": "组织可执行、尊重协作者的代码审查。",
      "url": "https://github.com/sickn33/antigravity-awesome-skills/tree/main/skills/code-review-excellence",
      "installCmd": "npx skills add sickn33/antigravity-awesome-skills --skill code-review-excellence"
    },
    {
      "id": "claude-api",
      "name": "claude-api",
      "category": "AI 开发",
      "sourceLabel": "Anthropic",
      "keywords": ["claude", "api", "sdk", "大模型", "接口", "anthropic"],
      "zhDesc": "使用 Claude API 和官方 SDK 开发应用。",
      "url": "https://github.com/anthropics/skills/tree/main/skills/claude-api",
      "installCmd": "npx skills add anthropics/skills --skill claude-api"
    }
  ],
  "categories": [
    { "id": "all", "name": "全部", "icon": "▸" },
    { "id": "文档办公", "name": "文档办公", "icon": "📎" },
    { "id": "前端开发", "name": "前端开发", "icon": "🎨" },
    { "id": "测试", "name": "测试", "icon": "🧪" },
    { "id": "部署运维", "name": "部署运维", "icon": "🚀" },
    { "id": "代码质量", "name": "代码质量", "icon": "✅" },
    { "id": "AI 开发", "name": "AI 开发", "icon": "🤖" }
  ]
};
