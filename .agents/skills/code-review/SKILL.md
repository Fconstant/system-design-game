---
name: code-review
description: Review changes since a fixed commit, branch, tag or merge-base for coding standards and requested behavior. Use when asked to review a diff, branch or work in progress.
---

# Code review

1. Pin the review scope with `bun scripts/git/pin-ref.ts [--committed] <fixed-point>`; use `--committed` only when uncommitted work is excluded. Default fixed point is `origin/main`.
2. Read the applicable coding rules in `docs/agents/coding.md` and the request/spec that defines expected behavior.
3. Inspect changed code and relevant callers/tests. Report only actionable findings with severity, file/line evidence and a concrete failure mode. Do not modify code.
4. Separate standards findings from spec findings. If there is no spec, say so and review against the user's request.
