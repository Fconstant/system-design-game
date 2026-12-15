---
name: repo-audit
description: Audit repository health or identify refactoring opportunities from read-only evidence. Use when asked for a repository audit; do not make changes unless the user selects findings.
---

# Repository audit

Modes: `health` and `refactor`. Keep findings evidence-based and write any detailed report only under `.tmp/`.

## Health

1. Capture `git status --short`, `bun scripts/git/ship.ts preflight --remote` when a remote is configured, and `bun scripts/agents/repo-audit.ts`.
2. Inspect OpenSpec active changes, CI workflows, package manifest and documented checks. Record each check as pass, fail with command, or not run with reason.
3. Do not install/upgrade dependencies, fetch or prune branches, switch branches, change files, commit or push.

## Refactor

Identify repeated or misplaced responsibilities from the source and history. For each finding include evidence, why it matters, a bounded change and risk. Do not implement until the user selects findings.
