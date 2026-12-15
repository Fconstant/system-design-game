---
name: record-decision
description: Record an approved project decision in its single owner document, update references and current context, and open an OpenSpec proposal without implementing when code must change. Use when the user explicitly asks to record a decision or settles a choice that changes an existing decision.
---

# Record a decision

Keep approved decisions in `docs/records/`, in pt-BR. Do not record an unapproved discussion or duplicate a decision's rationale in other documents.

1. Identify the exact decision and what existing wording it replaces. Search the repository in English and Portuguese for the old and new terms.
2. Update the owning record in place, or create one record if the decision is new. Include status, date, decision, reason and rejected alternative when useful.
3. Update `docs/agents/baseline.md` only when the consolidated product or architecture baseline changes. Update `CONTEXT.md` only when the phase, current status or open questions change. Other docs link to the owner.
4. If implementation or an API/data contract must change, create an OpenSpec proposal with `openspec-propose`; do not implement it as part of this skill.
5. Run `bun run validate:docs`. Report files updated and unresolved conflicts; do not create tracker issues or commit.
