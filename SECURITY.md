# Security policy

## Supported version

当前默认分支接收安全修复；仓库尚无正式 GitHub Release。

## Reporting a vulnerability

优先使用 GitHub 仓库的 **Security → Report a vulnerability** 私下报告。如果该入口暂不可用，请发送邮件至 `3602822098@qq.com`，主题注明 `[Security] claude-code-intro`。不要在公开 Issue 或第一封邮件中提交密钥、令牌、个人信息或可直接利用的敏感数据；维护者确认安全沟通方式后再补充细节。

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
