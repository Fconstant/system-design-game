# Visão de produto (rascunho vivo)

Rascunho de visão, não é spec nem proposta OpenSpec. Decisões em vigor estão em `docs/records/`; perguntas abertas estão indexadas em `CONTEXT.md`. Não implementar a partir deste documento sem uma change.

## O produto

Um **laboratório de system design**: o jogador recebe um problema real, monta uma arquitetura com componentes de software e a **simulação** executa a arquitetura dele sob carga — mostrando onde aguenta, onde quebra e por quê. Aprendizado pela consequência, não pela leitura: tenta, vê falhar, entende o trade-off, refaz.

## Loop central

1. **Problema** — enunciado com contexto, carga e restrições ("100 msg/min por usuário chegando de um serviço externo tipo messenger").
2. **Montagem** — o jogador compõe a arquitetura com componentes do catálogo, configurando atributos.
3. **Simulação** — tráfego sintético roda na arquitetura montada.
4. **Consequência** — quebras aparecem com nome (saturação, custo, latência) e explicação.
5. **Iteração** — troca componentes ou atributos e a simulação responde de novo.

A recompensa é ver o resultado mudar; nenhum score ou recompensa meta por enquanto (ver `docs/records/2026-12-16-experience-split.md`).

## Duas experiências

| Experiência | O que é | Sem cenário? |
| --- | --- | --- |
| **Sandbox** | Brincar livre com o catálogo: montar, simular, observar | Sim |
| **Desafios** | Cenário com objetivo; a simulação avalia e dá feedback | Não |

Mesmo motor, mesma simulação; a sandbox é a experiência core.

## Modelo de componentes

Componentes são famílias configuráveis com atributos (ver `docs/records/2026-12-16-component-model.md`). Ilustração de atributos e trade-off (números de exemplo, não calibrados):

| Componente | Atributos | Efeito na simulação |
| --- | --- | --- |
| DB | `kind: RELATIONAL / DOCUMENT / KV / VECTOR / GRAPH / TIME_SERIES`; capacidade em GB; réplicas | Muda o que o banco absorve bem (gravações por segundo, consultas por similaridade...) e o custo da solução |
| Memory Store | memória (GB) | Mais carga quente suportada, custo proporcional |
| Service | réplicas | Mais taxa de processamento, custo por réplica |
| Queue | buffer de mensagens | Absorve picos, adiciona latência de fila |

## Anatomia de um cenário

| Peça | O que é |
| --- | --- |
| Enunciado | contexto + carga + restrições |
| Espaço de solução | família(s) de arquitetura que aguentam |
| Modos de falha | o que a simulação detecta em cada solução errada ou cara |
| Material didático | explicação que aparece junto da falha |
| Extras | objetivos acima do mínimo (custo, p99) |

## Escada de dificuldade

Júnior → Pleno → Sênior → Staff, com Staff acima de Sênior. O nível é definido pela complexidade da solução esperada; severidade do feedback é constante (ver `docs/records/2026-12-16-difficulty-ladder.md`). Caráter por nível:

| Nível | Caráter do desafio | Exemplo |
| --- | --- | --- |
| Júnior | 1–2 componentes, quebra óbvia | "serviço + banco" com leitura quente |
| Pleno | cache ou queue, trade-off custo vs. latência | feed com cache: frescura dos dados vs. carga no banco |
| Sênior | failover, consistência, vários caminhos | checkout com fila duplicada vs. perda de mensagens |
| Staff | multi-região, restrições conflitantes | "aguentar 10× o pico gastando no máximo 2×" |

## Barra de fidelidade

Conceitos, números e trade-offs da simulação refletem comportamento real; a lição deve se aplicar IRL (ver `docs/records/2026-12-16-simulation-fidelity.md`).

## Perguntas abertas

Indexadas em `CONTEXT.md`; decisões novas entram por registro em `docs/records/`.
