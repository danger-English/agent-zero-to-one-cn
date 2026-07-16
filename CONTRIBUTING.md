# Contributing

感谢你改进这个中文 AI Coding Agent 入门项目。

## 开始前

1. 先搜索现有 Issue，避免重复工作。
2. 对明显的错误、失效链接和小型文案修复，可以直接提交 Pull Request。
3. 对新页面、较大的交互变化或新的外部服务，请先创建 Issue 说明目标和验证方式。

## 本地检查

```powershell
npm run check
npm test
npm run build:release -- --dry-run
```

静态页面可以直接用浏览器打开。涉及 API 时，配置所需环境变量并运行 `npx vercel dev`。

## Pull Request 要求

- 一次只解决一个清晰问题。
- 说明修改原因、影响页面和验证结果。
- 用户可见变化附截图。
- 不提交密钥、个人数据、绝对用户路径、第三方 Skill 副本、可执行文件或 ZIP。
- 新增发布文件时同步更新 `release-files.txt` 和 `ASSET_PROVENANCE.md`。
- 外部资源必须给出上游来源，并确认链接与许可证说明准确。
- 产品、价格、地区和政策信息必须链接官方来源并标注核验日期。

提交贡献即表示你有权提供这些内容，并同意按本仓库 MIT License 授权你的贡献。
