# AGENTS.md

## Goal

Maintain a truthful, beginner-friendly Chinese Agent 0→1 course, original project gallery, and upstream Skill index.

## Required checks

```powershell
npm run check
npm test
npm run build:release -- --dry-run
```

Preview changed HTML at desktop and 390px width. Check keyboard access, reduced motion, local assets, and unexpected network requests.

## Repository rules

- Keep Claude Code and Codex as equal beginner paths; place model compatibility experiments after the core project.
- Do not vendor or repackage third-party Skills, installers, executables, archives, screenshots, or private course material.
- APIs return upstream public metadata and install commands only; no public LLM endpoint.
- Do not publish account, payment, region-circumvention, proxy-node, temporary-number, or policy-evasion instructions.
- Facts about products, policies, availability, prices, or adoption require a source and verification date.
- Never commit credentials, personal data, absolute user paths, or local settings.
- Release only the paths in `release-files.txt`; generated ZIP files stay outside Git history.

See `CLAUDE.md` for architecture and API contracts.
