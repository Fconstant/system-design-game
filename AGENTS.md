# System Design Game — agent instructions

Entry point for any agent or person working in this checkout. Current phase and decisions: [`CONTEXT.md`](CONTEXT.md). The codebase and technical documentation use English; user-facing product text follows the language chosen for the product.

## Before any job

1. Read [`CONTEXT.md`](CONTEXT.md) in full for current state and open choices.
2. Check the branch and working tree before changing files; preserve work already present.
3. Read only the docs, specs and skills relevant to the task. Confirm current primary documentation for platform and dependency facts that may have changed.
4. Label hypotheses, approved decisions and open questions distinctly. If `NEEDS_DEV_INPUT.md` exists, read relevant items.

## Where to look

| Task                                    | Read when applicable                                                                                                          |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Terminology                             | [`docs/glossary.md`](docs/glossary.md)                                                                                        |
| Implement a behavior change             | Relevant `openspec/specs/**` and active `openspec/changes/<name>/`                                                            |
| Architecture or code change             | [`docs/agents/baseline.md`](docs/agents/baseline.md), [`docs/agents/coding.md`](docs/agents/coding.md), nearby code and tests |
| Broad planning or conflicting decisions | [`CONTEXT.md`](CONTEXT.md) and relevant records in `docs/records/`                                                            |

A record, design or change may still be a proposal; never treat a proposal as an approved decision.

## Keeping docs current

Full rules in [`docs/agents/docs-policy.md`](docs/agents/docs-policy.md). In short:

- One fact, one owner; elsewhere, link. Overwrite current decisions rather than appending history.
- A changed decision gets a record in `docs/records/`; update `CONTEXT.md` when project status changes.
- Fix docs made stale by the same change when the owner settles the text. Flag unclear or conflicting information instead of choosing.
- Never turn an unapproved conversation into a project rule.

## Specs and changes

`openspec/` is the home for implementation specs and plans. Use the pinned `bunx --bun openspec` command. Validate with `bun run validate:docs`. OpenSpec 2.4.1 provides `openspec-update-change` for revising an existing change; use `judge-round` and strict OpenSpec validation to verify implementation. A spec links its owning decision rather than restating rationale; a record never duplicates implemented behavior requirements.

| Artifact                              | Owns                                                          | Lifetime                                                  |
| ------------------------------------- | ------------------------------------------------------------- | --------------------------------------------------------- |
| Baseline                              | Consolidated product and architecture decisions               | Edited in place                                           |
| `docs/records/`                       | Each decision in force: what, who and why                     | One per decision in force                                 |
| `openspec/specs/<capability>/spec.md` | Current behavior contract                                     | Updated through an archived change or a narrow spec patch |
| `openspec/changes/<name>/`            | One in-flight change: proposal, design, tasks and spec deltas | Archived after completion                                 |

At the end of `openspec-propose`, write `overview.html` with `change-overview`, then run `spec-review` unless the change is simple and narrow. Regenerate the overview when later edits change what it shows.

## Git

Work on the checked-out branch unless asked otherwise. Branches are `feat/<slug>`, `fix/<slug>`, `chore/<slug>`, `ci/<slug>` or `docs/<slug>`; no ticket identifiers. Commits use `type(scope): subject`, where `scope` is the affected area. Use `ship-branch` when asked to commit, push or open/update a PR. Never commit or push on your own initiative.

## Needs developer input

`NEEDS_DEV_INPUT.md` is git-ignored and queues access, credentials, values or decisions only the developer can provide. Keep each item actionable and remove it when resolved.

## Agent harness

- Shared project skills live only in `.agents/skills/<name>/`; agent roles live in `.agents/roles/`.
- `.agents/policy.json` records confirmation-required commands and the session-start check. Apply its rules in any harness; do not add harness-specific adapters.
- Agent memory that applies to this repo belongs in `AGENTS.md`, `docs/agents/`, a skill or `openspec/config.yaml`.

## Precedence

An explicit instruction for the current task wins. Among project artifacts, a specific approved decision record wins over older summaries; the Baseline consolidates general decisions; `CONTEXT.md` indexes and navigates but does not replace detailed evidence.
