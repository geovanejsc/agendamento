# page-from-brief

## Quando usar
- Quando o usuario descrever uma tela em texto e quiser uma page Angular aderente ao mini-core.

## Quando nao usar
- Quando houver screenshot predominante; nesse caso, prefira `page-from-screenshot`.
- Quando o brief nao trouxer objetivo, conteudo minimo ou comportamento esperado; nesse caso, acione `missing-context-check`.

## Passos
1. Leia `AGENTS.md` e `docs/ui-guidelines.md`.
2. Inspecione pages semelhantes em `src/app/features/...`.
3. Classifique o pedido:
   - pagina informativa
   - formulario
   - listagem
   - dashboard/blocos
4. Monte a tela com PrimeNG, Tailwind e composicao local da propria feature.
5. Se a intencao for apenas visual, use mock data local e CTAs sem backend real.
6. Preserve o layout existente e nao mexa em navegacao global sem pedido explicito.
7. Ao final, registre claramente o que ficou como placeholder para negocio ou integracao.

## Saida Esperada
- Page funcional e coerente com o padrao visual e estrutural atual.
