# Agent Zero to One CN

纯 HTML、CSS 和原生 JavaScript 的中文 Agent 入门课程。默认流程是心法、Claude Code / Codex 平行二选一、第一个网页、作品实践、GitHub / Skill 进阶，最后才是可选兼容实验。

## 结构

```text
learn/                 核心课程与兼容实验
starter/               第一个网页和第一方示例 Skill
gallery/               四个原创单页作品
skills.html            上游 Skill 导航
prototype.html         GitHub 公开项目检索
api/                   现有只读导航 API
scripts/check-repo.mjs 公开边界与链接检查
scripts/build-release.mjs 原生 git archive 发布
```

`POST /api/concierge` 接收 `{ "query": "做 PPT" }`；`POST /api/search` 接收 `{ "query": "数据库管理" }`。响应只含公开上游元数据、来源链接和经确认的安装命令，不得代理下载、返回第三方文件或调用公开模型端点。

维护者可在本地或受控 CI 中使用模型辅助课程原型、来源整理和 PR 审查，但密钥只能来自环境变量或 Secret，输出必须记录来源并经人工复核，不能自动发布。

发布前运行 `npm run check`、`npm test` 和 `npm run build:release -- --dry-run`。标签发布只包含 `release-files.txt` 中的路径；素材权属记录在 `ASSET_PROVENANCE.md`。
