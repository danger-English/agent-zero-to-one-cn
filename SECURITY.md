# Security policy

## Supported version

当前默认分支接收安全修复；仓库尚无正式 GitHub Release。

## Reporting a vulnerability

请使用 GitHub 仓库的 **Security → Report a vulnerability** 私下报告。不要在公开 Issue 中提交漏洞细节、密钥、令牌、个人信息或可直接利用的数据。

如果私下报告入口不可用，可以新建一个不含技术细节的公开 Issue，仅说明“Private vulnerability reporting is unavailable”。维护者会先恢复私下报告入口，再请你通过该入口补充信息。

报告请包含：

- 受影响的文件、页面或 API；
- 可复现步骤；
- 实际影响；
- 建议修复（如有）。

维护者会先确认收到报告，再根据影响范围安排修复和披露。

## Scope

以下问题尤其值得报告：

- Serverless API 的输入验证、注入或权限问题；
- 意外暴露环境变量或访问令牌；
- 外部搜索结果导致的脚本注入；
- 未经授权重新分发第三方内容；
- 页面文案可能诱导用户违反平台政策。
