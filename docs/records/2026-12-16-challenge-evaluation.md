# Avaliação de desafio: quebra binária + métricas de cabeçalho

- **Status:** Em vigor.
- **Data:** 2026-12-16.
- **Decisão:** O judge de um desafio avalia a solução do jogador em duas camadas: (1) **quebras nomeadas**, detecção binária do modo de falha ("gravações acima do teto do DB"), acompanhadas do material didático; (2) **métricas de cabeçalho** da montagem (ex.: custo mensal, p99), apresentadas como assinatura do que foi montado. O caminho para métricas contínuas completas fica natural: os números começam por componente (cada peça já sabe seu custo e teto de carga) e os cenários vão acumulando os valores.
- **Motivo:** A quebra garante o ensino do erro; as métricas de cabeçalho dão a noção de trade-off que a sandbox precisa para fazer sentido — sem exigir calibração de cenário por cenário desde o início.
- **Alternativa descartada:** Só quebra binária; mostra o chão da solução e não ensina a otimizar.
