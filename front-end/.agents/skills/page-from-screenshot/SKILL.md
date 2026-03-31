# page-from-screenshot

## Quando usar
- Quando o usuario fornecer screenshot, mock ou referencia visual de uma tela a ser reproduzida no mini-core.

## Quando nao usar
- Quando existir apenas um brief textual sem imagem; use `page-from-brief`.
- Quando a screenshot nao mostrar informacao suficiente para estrutura, estados ou conteudo minimo; use `missing-context-check`.

## Passos
1. Leia `AGENTS.md` e `docs/ui-guidelines.md`.
2. Observe a screenshot e identifique:
   - hierarquia visual
   - blocos principais
   - densidade
   - componentes dominantes
3. Inspecione telas existentes, layout e tema antes de criar algo novo.
4. Reproduza primeiro a estrutura macro usando layout atual e composicao local na feature.
5. Use PrimeNG + Tailwind respeitando os tokens e espacamentos ja recorrentes.
6. Se a tarefa for so fidelidade visual, use mocks e conteudo placeholder seguro.
7. Nao altere globalmente tema, menu, sidebar, topbar ou rotas sem pedido explicito.
8. Se alguma parte da screenshot estiver ambigua, explicite a inferencia adotada.

## Saida Esperada
- Tela visualmente proxima da referencia, mas aderente ao sistema do mini-core.
