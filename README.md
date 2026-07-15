# Claude Code Intro

[![CI](https://github.com/danger-English/claude-code-intro/actions/workflows/validate.yml/badge.svg)](https://github.com/danger-English/claude-code-intro/actions/workflows/validate.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

面向中文初学者的开源 AI Coding Agent 入门与 Agent Skill 导航项目。它把安装、基础使用、个人实践案例和 Skill 发现整理成一套可直接浏览的静态网站，并提供轻量的 Skill 匹配 API。

- 在线站点：https://danger-English.github.io/claude-code-intro/
- 自定义域名：https://cclearning.cn/（与 GitHub Pages 指向同一站点）

## 项目解决什么问题

- 用中文、低门槛的方式解释 AI Coding Agent 能做什么。
- 提供可复用的安装、使用和项目启动材料。
- 把分散在不同上游仓库的 Agent Skills 做成可搜索的导航。
- 为初学者保留上游来源、安装命令和许可证入口。

第三方 Skill 不在本仓库镜像或重新打包。页面和 API 只提供上游链接与安装命令，安装前请查看并遵守对应项目的许可证。

## 网站结构

| 页面 | 文件 | 内容 |
|---|---|---|
| 为什么要用 | [index.html](index.html) | 作品展示与核心能力 |
| 怎么安装 | [install.html](install.html) | macOS / Windows 入门安装 |
| 怎么用好 | [usage.html](usage.html) | 项目约束与可复用模板 |
| Skills | [skills.html](skills.html) | Skill 介绍、搜索与上游安装入口 |
| 实战经验 | [experience.html](experience.html) | 建站案例、经验文档与启动包 |
| 检索原型 | [prototype.html](prototype.html) | GitHub 公开仓库中的上游 Skill 搜索实验 |

## 技术栈

- 纯 HTML、CSS 和原生 JavaScript
- Vercel Serverless Functions
- Three.js 粒子背景
- 基于关键词的本地需求匹配
- GitHub API，用于检索公开的上游 Skill 项目

## 本地预览

直接用浏览器打开 `index.html` 即可预览静态页面。

若要测试 Serverless API，请配置环境变量后使用 Vercel 本地开发：

```powershell
npx vercel dev
```

| 环境变量 | 用途 | 必需 |
|---|---|---:|
| `GITHUB_TOKEN` | 提高 GitHub API 限额；只需读取公开仓库 | 否 |

## 验证

```powershell
npm run check
npm test
```

检查会验证本地资源链接、JavaScript 语法、API 输入边界、第三方 Skill 镜像和高风险发布文案。相同检查也会在 Pull Request 和默认分支推送时由 GitHub Actions 运行。

## 贡献

欢迎提交 Issue 或 Pull Request。开始前请阅读 [CONTRIBUTING.md](CONTRIBUTING.md) 和 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)。

维护重点包括：

- 修复失效链接和过期安装命令；
- 核对上游 Skill 的来源与许可证变化；
- 改进中文初学者文档；
- 为页面和 API 增加可复现的检查。

安全问题请按 [SECURITY.md](SECURITY.md) 私下报告。

## 许可证

本项目原创代码与文档采用 [MIT License](LICENSE)。第三方依赖和资产保持各自许可证，详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

Claude、Claude Code、OpenAI、Codex 及其他产品名称属于各自权利人。本项目为社区维护项目，与这些公司不存在隶属或官方背书关系。
