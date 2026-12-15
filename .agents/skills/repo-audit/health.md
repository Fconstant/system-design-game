# Repository health evidence

- Run `bun scripts/agents/repo-audit.ts` once and retain its output.
- Inspect `bun run validate:docs` and `bun run validate:scripts` separately. Report exact failing commands; do not treat skipped checks as passes.
- Check open OpenSpec changes and their task progress; distinguish planned work from defects.
- Check configuration and workflow permissions for unintended write or deploy surfaces.
- Record findings with evidence, impact and a suggested next action. Do not modify the repository during an audit.
