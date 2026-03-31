# project-context-reader

## Quando usar
- Quando precisar entender rapidamente a arquitetura, convencoes e limites deste mini-core antes de criar ou alterar codigo.
- Quando a tarefa mencionar:
  - entender o projeto
  - inspecionar o padrao atual
  - seguir o padrao do repositorio
  - reaproveitar a arquitetura existente
- Quando uma nova feature depender de leitura previa do contexto real do codigo.

## Quando nao usar
- Quando a solicitacao ja estiver totalmente delimitada e o contexto tecnico ja tiver sido levantado na conversa e validado no codigo.
- Quando a tarefa for apenas um ajuste pequeno, pontual e claramente localizado, sem impacto em estrutura, navegacao, UI ou convencoes.
- Quando outra skill ja tiver feito essa leitura explicitamente no mesmo fluxo e nao houver mudanca de contexto.

## Objetivo
- Levantar rapidamente como este mini-core esta estruturado na pratica.
- Identificar os padroes reais que devem ser reutilizados.
- Evitar que o agente invente arquitetura paralela.
- Preparar uma base segura para a proxima etapa de implementacao.

## O que esta skill deve descobrir
Esta skill deve identificar, no minimo:

- como o projeto organiza `core`, `layout` e `features`
- como novas features sao estruturadas em `src/app/features/...`
- se o projeto usa `standalone components`
- se o projeto usa `signals`
- como o projeto organiza rotas
- como o menu lateral e definido
- como permissao e acesso sao aplicados
- como o projeto faz integracao com API
- quais convencoes visuais aparecem de forma recorrente
- qual feature existente e a melhor referencia para a tarefa atual

## Fontes obrigatorias de leitura
Antes de resumir o contexto, leia:

1. `AGENTS.md`
2. `docs/feature-conventions.md`
3. `docs/ui-guidelines.md`

Leia tambem, quando fizer sentido:
4. `docs/navigation-conventions.md`
5. `docs/integration-conventions.md`
6. `docs/definition-of-done.md`
7. `docs/brief-schema.md`

Depois disso, inspecione o codigo real em:
- `src/app/routes`
- `src/app/layout`
- `src/app/core`
- `src/app/features/...`

## Passos
1. Leia `AGENTS.md`.
2. Leia os docs essenciais do projeto.
3. Inspecione `src/app/layout` para entender shell, topbar, sidebar, menu e limites do layout global.
4. Inspecione `src/app/core` para entender infraestrutura transversal, auth, guards, services e integracao base.
5. Inspecione `src/app/routes` ou o ponto equivalente de roteamento do projeto.
6. Inspecione ao menos uma feature semelhante em `src/app/features/...`.
7. Identifique o padrao estrutural real usado nas features.
8. Identifique o padrao visual real mais recorrente.
9. Identifique o padrao de navegacao e permissao mais proximo da tarefa atual.
10. Resuma de forma curta e acionavel o que deve ser reutilizado.
11. Aponte o que ainda precisa ser confirmado antes de implementar, se houver algo relevante.

## O que observar no codigo
Durante a leitura, observe especialmente:

### Estrutura
- onde ficam pages, services, models, routes e components locais
- se as features tendem a ser simples ou separadas por subpastas
- se existe padrao claro para CRUDs, dashboards ou workflows

### UI
- como os cabecalhos de pagina sao montados
- como cards, tabelas e formularios aparecem
- quais utilitarios de Tailwind sao recorrentes
- quais componentes PrimeNG aparecem com mais frequencia
- como o dark mode esta sendo respeitado

### Navegacao
- como as rotas sao conectadas ao app
- como o menu lateral recebe novas entradas
- como `routerLink`, guards e `data.access` sao aplicados
- se o projeto usa lazy loading e como isso e feito

### Integracao
- se existe `ApiClientService`
- como os services consomem dados
- se ha features mock-first
- como loading, erro e estados de dados sao tratados

### Permissao e acesso
- como roles ou regras de acesso sao representadas
- onde `accessGuard` ou equivalente e aplicado
- qual feature administrativa serve de melhor referencia

## Heuristicas de leitura
- Prefira o codigo real do repositorio a suposicoes abstratas.
- Prefira a feature mais proxima do pedido atual como referencia.
- Quando houver conflito entre documentacao e codigo real, trate o codigo real como fonte principal e aponte a divergencia.
- Nao proponha arquitetura nova antes de entender a atual.

## Formato de Resposta Esperado
A saida desta skill deve ser curta, objetiva e acionavel.

Ela deve resumir:

- arquitetura geral do projeto
- padrao de feature
- padrao de UI
- padrao de navegacao
- padrao de integracao
- melhor referencia interna para a tarefa atual
- limites importantes do layout global
- o que ainda precisa ser confirmado antes da implementacao, se houver

## Exemplo de saida esperada
- O projeto usa `standalone components` e organiza features dentro de `src/app/features/...`.
- O layout global e centralizado em `AppLayout`, com sidebar e topbar ja definidos.
- O padrao de integracao usa `ApiClientService`.
- O padrao visual dominante e PrimeNG + Tailwind + superficies `surface-*` com cards arredondados.
- A feature mais proxima para reutilizar como referencia e `<feature-x>`.
- Para esta tarefa, devem ser reutilizados o padrao de rotas de `<feature-x>` e o padrao de acesso de `<feature-y>`.
- Ainda falta confirmar apenas `<lacuna relevante>`, se aplicavel.

## O que esta skill nao deve fazer
- Nao deve implementar a feature.
- Nao deve alterar codigo.
- Nao deve inventar estrutura nova sem necessidade.
- Nao deve responder com analise generica sem apontar referencias reais do repositorio.
- Nao deve substituir `missing-context-check` quando houver lacuna critica de negocio ou integracao.

## Resultado Esperado
- Diagnostico curto e confiavel do projeto atual.
- Lista clara do que deve ser reutilizado.
- Base segura para a skill seguinte implementar com menos improviso.