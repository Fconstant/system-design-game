# System Design Game

A Bun workspace monorepo for a web frontend and backend. This repository currently contains the development harness only; application code and framework choices are not in place yet.

## Prerequisites

- Bun `1.4.5` (pinned in `package.json`)
- Git
- GitHub CLI (`gh`) authenticated for GitHub

## Setup

```sh
bun install --frozen-lockfile
bun run setup
bun run doctor
```

`setup` checks required tools, installs the pinned workspace dependencies, activates repository Git hooks and tries to install the pinned gitleaks scanner. It does not change shell startup files or install global tools.

## Common commands

| Command                        | Purpose                                                      |
| ------------------------------ | ------------------------------------------------------------ |
| `bun run validate`             | Run documentation and script validation                      |
| `bun run validate:docs`        | Check context links, OpenSpec artifacts and generated skills |
| `bun run validate:scripts`     | Run Biome, TypeScript and Bun tests                          |
| `bun run audit`                | Audit production dependencies                                |
| `bun run pending -- <command>` | Manage the local queue of developer decisions                |
| `bun run ship -- preflight`    | Inspect branch, remote and working-tree state                |

## Layout

```text
.agents/              Shared project skills, roles and policy
.github/              CI validation and dependency audit
.githooks/            Commit and pre-commit guards
apps/                 Application workspaces (added with application code)
docs/                 Agent guidance, decisions and glossary
openspec/             Behavior specs and in-flight change plans
packages/             Shared workspaces (added when needed)
scripts/              Bun/TypeScript developer, docs, CI and Git tools
```

See [`AGENTS.md`](AGENTS.md) for contribution conventions and [`CONTEXT.md`](CONTEXT.md) for current decisions and open choices. No app dev command exists until the frontend and backend are designed.
