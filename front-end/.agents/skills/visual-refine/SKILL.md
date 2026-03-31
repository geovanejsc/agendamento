# visual-refine

## Quando usar
- Quando ja existe uma tela implementada e a tarefa e melhorar fidelidade visual, acabamento, legibilidade ou consistencia com o mini-core.

## Quando nao usar
- Quando a solicitacao for criar uma feature do zero.
- Quando o principal problema for falta de contexto funcional, nao aparencia; nesse caso use `missing-context-check`.

## Passos
1. Leia `AGENTS.md` e `docs/ui-guidelines.md`.
2. Inspecione a tela atual e compare com referencias internas do projeto.
3. Corrija primeiro os pontos de maior impacto:
   - espacamento
   - hierarquia tipografica
   - alinhamento
   - densidade de cards e tabelas
   - estados vazios/loading/error
4. Prefira ajustes por composicao local na feature antes de criar CSS novo.
5. Preserve o layout existente e o esquema de tokens `surface-*`.
6. Evite refatoracoes estruturais amplas se a tarefa for apenas visual.
7. Ao final, descreva o que foi refinado e o que continuou igual por decisao intencional.

## Saida Esperada
- Tela mais consistente com o mini-core, sem criar arquitetura paralela.
