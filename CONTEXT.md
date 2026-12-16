# System Design Game — Current Context

Updated: 2026-12-16

## Phase

- [15/12/26] **Bootstrap: harness only; no application code yet.** The project will provide a web frontend and backend in a Bun workspace monorepo. Framework choices remain open.
- [16/12/26] **Product vision drafted** in [`docs/planning/product-vision.md`](docs/planning/product-vision.md). Sandbox and challenges are the two planned experiences; no application code yet.

## Decisions in force

| Decision                                                                        | Since    | Record                                                                         |
| ------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------ |
| Use Bun across frontend, backend and repository scripts; no Makefile.           | 15/12/26 | [Bun toolchain and scripts](docs/records/2026-12-15-bun-toolchain.md)          |
| Use only the harness-agnostic `.agents/` project setup; no Claude Code adapter. | 15/12/26 | [Agent harness location](docs/records/2026-12-15-agents-only.md)               |
| Use Bun workspaces under `apps/*` and `packages/*`.                             | 15/12/26 | [Bun toolchain and scripts](docs/records/2026-12-15-bun-toolchain.md)          |
| Keep `CONTEXT.md` as a short index of current state.                            | 15/12/26 | [Context index](docs/records/2026-12-15-context-index.md)                      |
| No issue tracker or ticket IDs for now.                                         | 15/12/26 | [Git naming without a tracker](docs/records/2026-12-15-git-without-tracker.md) |
| Code, identifiers and routes use English.                                       | 15/12/26 | [English code](docs/records/2026-12-15-english-code.md)                        |
| Target audience: self-improvement first, interview prep as a derived mode.      | 16/12/26 | [Product audience](docs/records/2026-12-16-product-audience.md)                |
| Simulation must be applicable IRL: behavior fidelity over breadth of knobs.     | 16/12/26 | [Simulation fidelity](docs/records/2026-12-16-simulation-fidelity.md)         |
| Components are configurable nodes with attributes driving behavior and cost.    | 16/12/26 | [Component model](docs/records/2026-12-16-component-model.md)                 |
| Sandbox and challenges are separate experiences; meta-gamification is deferred. | 16/12/26 | [Experience split](docs/records/2026-12-16-experience-split.md)               |
| Challenge evaluation: named binary breaks + headline metrics of the build.      | 16/12/26 | [Challenge evaluation](docs/records/2026-12-16-challenge-evaluation.md)       |
| Difficulty level = complexity of the expected solution; feedback severity fixed.| 16/12/26 | [Difficulty ladder](docs/records/2026-12-16-difficulty-ladder.md)             |
| Player-facing text in English via i18n keys from the first draft.               | 16/12/26 | [Product language](docs/records/2026-12-16-product-language.md)               |

## Open questions

- [15/12/26] Choose frontend and backend frameworks before the first application code.
- [16/12/26] Judge approach: deterministic rules, Jev (System One model, TypeSafe AI), LLM judge, or hybrid — parked; candidates in [`docs/planning/judge-options.md`](docs/planning/judge-options.md).
