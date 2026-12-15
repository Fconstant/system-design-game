# Bun em toda a base, sem Makefile

- **Status:** Em vigor.
- **Data:** 2026-12-15.
- **Decisão:** Frontend, backend, scripts e workflow local usam Bun. O monorepo terá workspaces `apps/*` e `packages/*`. Comandos de projeto ficam em `package.json`; não haverá Makefile.
- **Motivo:** Uma ferramenta e uma interface de comandos para toda a base.
- **Alternativa descartada:** Manter Makefile como fachada; duplicaria comandos que `package.json` já oferece.
