---
name: judge-round
description: Run an independent spec-and-architecture review after implementation, then apply findings according to their risk. Use before merge/archive or when the user asks for a judge round.
---

# Judge round

1. Pin the fixed point with `bun scripts/git/pin-ref.ts <fixed-point>`; default to `origin/main`, except an uncommitted stage review uses `HEAD`.
2. Identify the governing OpenSpec change or spec, if any. Without one, judge architecture against `AGENTS.md` and `docs/agents/baseline.md`.
3. Dispatch a read-only subagent using `.agents/roles/judge.md` through `dispatch-judge`; include the diff and relevant specs, not unrelated conversation history.
4. Report evidence-backed findings. Fix ordinary implementation issues directly; stop for developer input on public contracts, stored data, security, destructive behavior, removed behavior, cost or conflicts with approved decisions.
5. Run the checks for affected areas after fixes. Re-run the judge for a failed round, at most twice.
