---
name: spec-review
description: Review an OpenSpec proposal, design, specs and tasks for gaps, contradictions, feasibility and scope before implementation. Use after proposing a change and before code is written.
---

# Spec review

1. Locate the named change, or the only active change from `bunx --bun openspec list`. If several exist and none is specified, report their names and ask which one.
2. Read `proposal.md`, `design.md`, `specs/**` and `tasks.md` in full, plus only the code and decisions needed to assess feasibility.
3. Dispatch a read-only subagent using `.agents/skills/spec-review/reviewer.md` and the relevant lenses. The reviewer checks completeness, contradictions, implementation feasibility and task/check ordering.
4. Return findings with artifact/section evidence and severity. Do not change artifacts unless the user asks to apply fixes.
5. After approved fixes, run `bunx --bun openspec validate <change> --strict` and check `bun run validate:docs`.
