---
name: openspec-patch
description: Edit an existing capability spec directly in the same change as a narrow bug fix, value correction or follow-up, without creating an OpenSpec change folder. Use only when the existing contract already owns the behavior.
---

# Patch an existing spec

A direct patch is appropriate for a narrow correction to an existing behavior contract. New behavior, a new capability, or a change needing design alternatives requires `openspec-propose` instead.

1. Read the capability's current spec and the source code/tests it describes.
2. Update the relevant requirement or scenario, preserving observable behavior and avoiding copied rationale.
3. Update implementation, tests and other text that states the same fact in the same change.
4. Run `bunx --bun openspec validate --specs --strict` and `bun run validate:docs`.
5. Report the changed contract and verification. Do not create an issue or commit.
