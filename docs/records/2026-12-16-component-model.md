# Componentes configuráveis com atributos

- **Status:** Em vigor.
- **Data:** 2026-12-16.
- **Decisão:** Componentes são nós configuráveis com atributos que mudam comportamento e custo. Exemplos: um DB tem atributo de família (`kind: RELATIONAL | DOCUMENT | KV | VECTOR | GRAPH | ...`) e capacidade (ex.: memória ou disco em GB); mais capacidade suporta mais carga e encarece a solução — trade-off explícito. O catálogo cresce por demanda dos cenários, nunca antes. Guardrail do meio termo: cada atributo precisa mudar algo observável na simulação ou no custo; sem isso, não entra.
- **Motivo:** Atributos deixam trade-offs expressíveis sem duplicar componentes por variante (um DB com famílias em vez de um componente por família).
- **Alternativa descartada:** Um componente fixo por família, sem atributos; catálogo explode e o trade-off de capacidade some.
