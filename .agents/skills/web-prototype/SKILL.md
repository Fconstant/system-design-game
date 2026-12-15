---
name: web-prototype
description: Prototype a proposed web screen, flow or interaction as throwaway, clickable HTML with switchable variants before implementing the real application. Use when asked for a prototype, mockup or design alternatives; keep all prototype artifacts under `.tmp/prototypes/`.
---

# Web prototype

Use this skill for a proposed or changed web screen in `apps/web`. Prototypes are throwaway design artifacts; they are not production UI and never establish product behavior.

## Workflow

1. Confirm the screen and variants required from the request; do not invent product requirements.
2. Create `.tmp/prototypes/<change-or-slug>-<screen>/` (git-ignored). Keep variants and mock data local to that folder. Copy `.agents/skills/web-prototype/kit/*` into it.
3. Build with Bun. Install prototype-only dependencies in that folder, never in the root workspace:
   ```sh
   cd .tmp/prototypes/<change-or-slug>-<screen>
   bun init -y
   bun add react react-dom
   bun add -d @types/react @types/react-dom
   bun build.ts
   ```
4. Use accessible semantic controls, keyboard interaction, responsive layouts, and realistic empty/loading/error states where applicable. Keep interactions genuinely usable; do not implement application APIs or persistence.
5. Open the built page in the browser and verify each requested variant and interaction. Report the exact local path and any unverified behavior.
6. Keep it outside Git. Only publish a gist when explicitly requested.

## Kit

`kit/build.ts` bundles the prototype entry with Bun. `kit/proto.tsx` is a small React example; copy the kit into the scratch directory before adding dependencies. Avoid project-specific component libraries so the prototype stays portable.
