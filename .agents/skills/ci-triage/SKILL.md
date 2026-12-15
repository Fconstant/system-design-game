---
name: ci-triage
description: Triage a failed GitHub Actions pull-request check, separating branch regressions from main drift, flakes and outages. Use when a CI check fails.
---

# CI triage

1. Gather failing-check evidence from GitHub Actions with `gh pr checks` and `gh run view --job <job-id> --log-failed`. Preserve the exact failed step and error excerpt.
2. Compare the branch failure with the same workflow on the base branch. Distinguish branch-caused failures from main drift, infrastructure outages and flaky tests.
3. For a branch regression, reproduce with the smallest matching command from `.github/workflows/ci.yml`, fix the root cause and run its focused check. Do not widen to a full suite unnecessarily.
4. Do not push a fix or alter unrelated failures. Report what failed, the evidence, whether it is actionable in this branch, and what remains unverified.
