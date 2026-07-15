# AGENTS.md

## Goal

Maintain a truthful, beginner-friendly Chinese guide and Agent Skill index.

## Required checks

```powershell
npm run check
npm test
```

Preview changed HTML in a browser. For user-visible changes, verify the exact route and local assets.

## Repository rules

- Do not vendor or repackage third-party Agent Skills.
- Return upstream URLs and install commands from both APIs.
- Keep the upstream search non-transactional and limited to public project metadata.
- Do not publish region-circumvention, proxy-node, virtual-card, or policy-evasion instructions.
- Do not claim usage, adoption, prices, availability, or policy facts without a source and verification date.
- Never commit secrets or local-only settings.
- Keep changes scoped; preserve existing visual language unless the task is a redesign.

See `CLAUDE.md` for architecture and API contracts.
