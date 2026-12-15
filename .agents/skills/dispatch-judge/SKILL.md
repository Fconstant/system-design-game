---
name: dispatch-judge
description: Dispatch an independent read-only judge to assess an implementation against its spec and architecture. Used by judge-round when the active harness has no dedicated judge agent.
---

# Dispatch a judge

The judge's reusable role instructions live in `.agents/roles/judge.md`. Dispatch a read-only subagent with those instructions and the exact subject, stage and fixed point; include the relevant change artifacts and diffs, not the conversation transcript. Do not dispatch a second judge unless the review scope cannot fit one careful pass. Report findings with file and line evidence, then apply them under `judge-round`.
