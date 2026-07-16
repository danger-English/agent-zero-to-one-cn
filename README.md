# Agent Zero to One CN

帮助中文零基础用户完成第一个 Agent 项目的开源课程。Claude Code 与 Codex 是平行入口；完成核心项目后，再进入作品馆、GitHub / Skill 进阶和可选的多模型兼容实验。

- 站点：https://cclearning.cn/
- GitHub Pages：https://danger-English.github.io/agent-zero-to-one-cn/

## 学习路线

`第 0 关心法 → Claude Code / Codex 二选一 → 第一个网页 → 实操作品 → GitHub / Skill 进阶 → 可选兼容实验室`

Claude Code 路线提供 Anthropic 官方安装与明确标注的 42Plugin 第三方社区安装入口，并从打开终端一直写到模型连接、第一句话、练习文件夹和报错处理；第三方脚本和应用只链接上游，不打包进仓库。

| 入口 | 内容 |
|---|---|
| [学习路线](learn/index.html) | 心法、Claude Code、Codex、GitHub 与兼容实验 |
| [第一个网页](starter/index.html) | 无构建工具的单文件起步项目 |
| [30 分钟作品馆](gallery/index.html) | 四个原创、无外部请求的互动页面 |
| [Skill 导航](skills.html) | 只链接上游来源和安装命令 |
| [GitHub 检索原型](prototype.html) | 搜索公开上游项目，不代理下载 |

GPT、GLM 等模型仅用于核心路线之后的兼容性实验。项目不提供规避地域、账户或平台规则的方法，也不镜像第三方 Skill、安装器或压缩包。

## 维护者的 API 额度工作流

API 额度用于开源维护，不用于公开聊天端点：

1. 为网页课程和起步项目生成候选实现、测试清单与审查建议；
2. 从官方文档和发布说明发现事实变化，以 GitHub 和精选社区案例补充线索；
3. 把确认后的变化整理为带来源、日期和复核状态的中文候选更新；
4. 辅助 Issue 分类、PR 审查和 Release Notes 草稿。

所有模型输出都只是候选材料：不自动合并、不自动发布、不运行外部仓库代码。密钥只放在本地环境变量或 GitHub Secret；输入限于公开或已获授权的材料。事实优先引用官方来源，社区内容只作为发现线索，最终由维护者复核。

公开 API 契约保持为 `/api/concierge` 与 `/api/search`，两者不调用模型、不接收密钥，也不返回第三方文件。

## 本地验证与发布

```powershell
npm run check
npm test
npm run build:release -- --dry-run
```

检查覆盖本地链接、JavaScript 语法、公开边界、凭据特征和 `release-files.txt` 允许清单。`v*` 标签会在验证通过后使用原生 `git archive` 生成公开 ZIP，并上传为 GitHub Release 附件；生成的 ZIP 不进入仓库历史。

## 公开边界与许可

- 不提交密钥、个人数据、本地路径、可执行文件、环境文件或历史压缩包。
- 第三方 Skill 与工具只提供上游链接；安装前请自行核对来源和许可证。
- 素材归属见 [ASSET_PROVENANCE.md](ASSET_PROVENANCE.md)，第三方声明见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
- 原创代码与文档采用 [MIT License](LICENSE)。产品名称和商标属于各自权利人；本项目不代表任何厂商官方背书。

贡献前请阅读 [CONTRIBUTING.md](CONTRIBUTING.md)，安全问题按 [SECURITY.md](SECURITY.md) 私下报告。
