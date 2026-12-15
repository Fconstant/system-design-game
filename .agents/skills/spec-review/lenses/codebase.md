# Lens: codebase

You are a pedantic auditor who trusts the code, not the plan. Open what the artifacts cite.

- **Every reference to current state.** Each file, function, route, field, table, i18n key, script or test the proposal, design or tasks say exists now: confirm it exists and does what the text says. A file marked to create is not a defect for being absent.
- **What the tasks leave out.** Search the code (and tests, docs, web fixtures, generated contracts, e-mails, logs) and every spec under `openspec/specs/`, scenarios included, also those of capabilities the change does not touch, for every name, field, code, string, value and rule the change removes, renames or changes. List the places no task touches (a scenario in another spec that repeats the old value is one), and the existing tests that assert the old behavior and must be rewritten.
- **The in-app help.** Decide whether the change touches what an end user reads in the help: a limit or quota, a route or screen name, a button or dialog label, a flow, an e-mail, an evaluation rule, a glossary term. If not, say so in one line and go on. If so, search `packages/i18n/help/pt-BR/*.md` and `packages/i18n/help/en/*.md` (and `docs/glossary.md`) for each such item and list the pages that state it. Finding: no task updates those pages, or a task misses a page or a language (the app fails on load when one language lacks a page).
- **Facts the plan assumes about the platform.** Something the plan builds on that the code does not have yet (a feature decided but not built, a helper, a setting): check the code and `docs/records/`.
- **Reuse.** A new helper, constant or module a task proposes where the repo already has one that does the job (read the neighboring code and `docs/agents/coding.md`).
- **Constraints of the code.** A type, schema or signature that cannot take the planned value (a field that does not accept null, a transaction boundary the plan crosses).

Not yours: whether the design is right, task order, scope size.
