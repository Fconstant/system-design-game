---
name: ship-branch
description: Commit, push, open or update a concise GitHub pull request, or clean up a merged branch when explicitly asked. Never commits or pushes on its own initiative.
---

# Ship a branch

Run `bun scripts/git/ship.ts preflight` first. Use the branch and commit conventions in `AGENTS.md`; there is no issue tracker or ticket ID. Never create commits, push, or open a PR unless the user asks.

## Commit

1. Review the diff and focused checks. Stage only the requested files and preserve unrelated staged work.
2. Use `type(scope): subject`; `scripts/git/check-names.ts` validates the subject. The pre-commit hook scans staged secrets and validates docs when relevant.
3. Commit only after the user explicitly requested a commit.

## Push and pull request

When asked to push, run `bun scripts/git/ship.ts push`. When asked to open or update a PR, write a concise title and body, then run `bun scripts/git/ship.ts pr-sync --title <title> --body-file <path>`. Resolve rebase conflicts rather than dropping work. Report the PR URL and check status only after observing them.

## Cleanup

Run `bun scripts/git/ship.ts cleanup [branch]` only when the user asks to clean up a merged branch. It verifies merge state before removing local and remote branches/worktrees. `sweep` operates on merged PR branches; never use it without an explicit request.
