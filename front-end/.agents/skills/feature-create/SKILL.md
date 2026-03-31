# feature-create

## Quando usar
- Quando a tarefa for criar uma nova feature Angular neste mini-core.
- Quando houver necessidade de estruturar page, route, service, model e components locais seguindo o padrao atual.

## Quando nao usar
- Quando a solicitacao for apenas refinar visual de uma tela ja existente.
- Quando faltar contexto basico da feature; nesse caso, acione `missing-context-check`.

## Passos
1. Leia `AGENTS.md`, `docs/feature-conventions.md` e `docs/ui-guidelines.md`.
2. Inspecione uma feature semelhante em `src/app/features/...`.
3. Defina se a feature sera:
   - visual com mock data
   - integrada com API existente
4. Crie a estrutura minima da feature em `src/app/features/<feature>/`.
5. Use `standalone components`, `signals` e `ApiClientService` quando houver integracao.
6. Monte a UI localmente na propria feature.
7. Mantenha a page enxuta; extraia `components/` se o template crescer.
8. Nao altere layout global, topbar, sidebar, menu, auth ou guards sem pedido explicito.
9. Se a integracao ainda nao estiver definida, entregue a feature com `mocks/` e pontos claros para preenchimento humano posterior.

## Saida Esperada
- Feature coerente com o projeto atual.
- Separacao clara entre UI, modelo e integracao.
