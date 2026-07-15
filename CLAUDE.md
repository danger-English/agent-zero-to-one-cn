# Claude Code Intro

中文 AI Coding Agent 入门与 Agent Skill 导航项目。站点面向第一次接触终端和 AI 编程工具的用户，强调单一路径、可复制命令、真实能力与可验证结果。

## 不可破坏的边界

- 不把第三方 Skill、源码目录或 ZIP 镜像进本仓库。
- Skill 搜索只返回上游链接与安装命令，不代理下载或重新打包。
- 安装前必须让用户看到上游来源和许可证提示。
- 不发布绕过地区限制、代理节点、虚拟卡或规避平台政策的操作指南。
- 全网检索页只搜索公开上游项目，不实现收费、支付或第三方文件交付。
- 不夸大产品能力、使用量或项目采用度。

## 结构

```text
index.html            首页与案例
install.html          入门安装
usage.html            使用方法与项目约束
skills.html           Skill 导航与匹配
experience.html       实战经验
prototype.html        全网检索交互原型
api/concierge.js      关键词需求匹配，返回上游安装信息
api/search.js         GitHub 搜索，返回上游项目
skills-data.js        静态 Skill 索引
scripts/check-repo.mjs 仓库检查
```

前端使用纯 HTML、CSS 和原生 JavaScript。页面共享 `style.css`、`shared.js` 和 `particles.js`。

## API 契约

`POST /api/concierge`

```json
{ "query": "做 PPT" }
```

成功响应只包含匹配结果、`sourceUrl` 和 `installCmd`，不得包含第三方文件或 base64 ZIP。

`POST /api/search`

```json
{ "query": "数据库管理" }
```

返回 GitHub 公开仓库中的上游项目元数据；仅确认到具体 `SKILL.md` 时返回安装命令。

## 环境变量

- `GITHUB_TOKEN`：可选，只用于提高公开仓库查询限额，不要求写权限。

## 验证

改动后运行：

```powershell
npm run check
npm test
```

页面可直接打开预览；API 本地调试使用 `npx vercel dev`。没有验证输出时，不报告“已完成”。

## 部署

- GitHub Pages：默认分支根目录。
- Vercel：静态页面与 `api/` Serverless Functions。
- 自定义域名：https://cclearning.cn/

发布前确认页面、部署地址和 README 的关键说明一致。
