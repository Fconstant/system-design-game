# System Design Game — Current Context

Updated: 2026-12-15

## Phase

- [15/12/26] **Bootstrap: harness only; no application code yet.** The project will provide a web frontend and backend in a Bun workspace monorepo. Framework choices remain open.

## Decisions in force

| Decision                                                                        | Since    | Record                                                                         |
| ------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------ |
| Use Bun across frontend, backend and repository scripts; no Makefile.           | 15/12/26 | [Bun toolchain and scripts](docs/records/2026-12-15-bun-toolchain.md)          |
| Use only the harness-agnostic `.agents/` project setup; no Claude Code adapter. | 15/12/26 | [Agent harness location](docs/records/2026-12-15-agents-only.md)               |
| Use Bun workspaces under `apps/*` and `packages/*`.                             | 15/12/26 | [Bun toolchain and scripts](docs/records/2026-12-15-bun-toolchain.md)          |
| Keep `CONTEXT.md` as a short index of current state.                            | 15/12/26 | [Context index](docs/records/2026-12-15-context-index.md)                      |
| No issue tracker or ticket IDs for now.                                         | 15/12/26 | [Git naming without a tracker](docs/records/2026-12-15-git-without-tracker.md) |
| Code, identifiers and routes use English.                                       | 15/12/26 | [English code](docs/records/2026-12-15-english-code.md)                        |

## Open questions

- [15/12/26] Choose frontend and backend frameworks before the first application code.
