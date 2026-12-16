# Opções de judge (rascunho estacionado)

Rascunho de planejamento, não é decisão. A abordagem do judge está em aberto (ver `CONTEXT.md`). Verificado em 16/12/26; números de vendedor marcados como tais.

## Famílias candidatas

| Família | O que é | Custo / risco |
| --- | --- | --- |
| Regras determinísticas | Categorias e tetos escritos à mão por componente/cenário | Previsível e barato de rodar; autoria pesada |
| LLM judge | Modelo de linguagem lê a montagem e julga os trade-offs | Interpreta qualquer montagem; caro, lento (segundos), pode alucinar |
| **Decision model** (ex.: Jev) | Modelo de decisões estruturadas: estado + perguntas tipadas entram, decisões tipadas com probabilidades calibradas saem; a saída sempre cabe no esquema — sem alucinação *de formato*, mas pode errar a decisão | Candidato natural para categorização de trade-offs em tempo de simulação. Ver detalhes abaixo |
| Híbrido | Regras para as quebras nomeadas; decision model ou LLM para nuances não mapeadas | O caminho mais provável; combinação a desenhar |

## Categoria: decision models (dez/2026)

Jev não está sozinho; a categoria já tem vários players, o que reduz o risco de dependência de um vendedor:

- **Hospedados**: Jev (TypeSafe, `jev-1.14.0`/`jev-1.13.0`), OpenAI Decisions API ($0.10/MTok), Gemini Decision 1 ($0.10/MTok), Cloudflare Clef ($0.24/MTok), Microsoft-Decision-1 ($0.042/MTok), Mercury Decide ($0.02/MTok).
- **Open weights** (sem dependência de API): Liquid AI d1 (textuais e checkpoint publicado), Baseten mammoth-1/elephant-1.
- Jev custa $0.042/MTok de input (output grátis), via API da TypeSafe ou OpenRouter; sem free tier; context 64k (262k com header); rate limits por organização.
- Latência: vendor reclama 70–500 ms; medição independente (Artificial Analysis, 11/2026): 78–127 ms por task; rival Cloudflare mediu 524 ms median — usar com contas.

## Onde decision models quebram (página "jaggedness" da TypeSafe)

- Muito literais; fracos em **aritmética, números e comparações de datas** — o próprio vendor manda manter isso em código determinístico.
- Fracos em indireção multi-passos e em estados grandes cheios de detalhe irrelevante (precisaríamos filtrar o estado da montagem antes de enviar).
- Vulneráveis a conteúdo adversarial (HiddenLayer testou injeção em um agente com Jev — passou). Não firewall.

## Implicações diretas para o produto

- Os números da simulação (saturação, custo, p99) têm que sair de **cálculo determinístico nosso** de qualquer jeito — nem LLM nem decision model são a fonte de aritmética. O modelo só categoriza/julga (ex.: "essa topologia absorve o pico? escolha; score de confiança").
- Nossa decisão de fidelidade IRL (`docs/records/2026-12-16-simulation-fidelity.md`) pede quebra binária determinística; decisão model seria camada complementar, nunca a fonte da verdade.
- Se um dia usarmos Jev, fixar versão (`jev-1.14.0`, não `jev-latest`) para o comportamento do judge ser reproduzível.

Fontes: [System One — docs TypeSafe](https://docs.typesafe.ai/concepts/system-one) · [pricing e limites](https://docs.typesafe.ai/models) · [model jaggedness](https://docs.typesafe.ai/model-jaggedness) · [Jev pricing/speed com medições independentes](https://systemonemodels.org/guides/jev-speed-and-pricing) (atualizado 14/11/2026) · [AI Tamer sobre o Jev](https://aitamer.news/posts/typesafe-jev-decision-model-explained/) (25/11/2026) · [post de lançamento](https://typesafe.ai/blog/introducing-system-one-models-and-jev) (15/09/2026).
