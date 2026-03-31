# feature-execution-orchestrator

## Quando usar
- Quando o objetivo for executar uma feature de ponta a ponta a partir de `feature-input/`.
- Quando existir `brief.md` ou `discovery.md` e for preciso decidir o fluxo correto de implementacao.
- Quando a tarefa envolver mais de uma etapa, como:
  - leitura de contexto
  - checagem de lacunas
  - criacao de feature
  - registro de rota e menu
  - validacao final
- Quando for necessario escolher a skill correta com base no tipo da feature.

## Quando nao usar
- Quando a tarefa for apenas um ajuste pequeno e claramente localizado.
- Quando o usuario pedir explicitamente uma skill especifica e o fluxo ja estiver claro.
- Quando o objetivo for somente gerar ou revisar um `brief.md`.
- Quando o trabalho nao envolver criacao ou evolucao relevante de feature.

## Objetivo
- Orquestrar o fluxo correto de implementacao dentro do mini-core.
- Escolher as skills adequadas para cada tipo de feature.
- Reduzir improviso na execucao.
- Garantir que a implementacao siga o padrao do projeto, da entrada ate a validacao final.

## O que esta skill deve fazer
Esta skill deve:

- ler o contexto do projeto antes de implementar
- ler a entrada da feature em `feature-input/`
- decidir se o contexto esta suficiente
- escolher a trilha de execucao correta
- acionar a skill adequada para o tipo de feature
- registrar rota e menu quando isso fizer parte do escopo
- validar o resultado final contra o mini-core
- reportar com clareza o que foi feito e o que ficou pendente

## Fontes obrigatorias de leitura
Antes de decidir a execucao, leia:

1. `AGENTS.md`
2. `docs/feature-conventions.md`
3. `docs/ui-guidelines.md`
4. `docs/navigation-conventions.md`, quando houver navegacao
5. `docs/integration-conventions.md`, quando houver dados ou API
6. `docs/definition-of-done.md`
7. `docs/brief-schema.md`, quando o input principal vier de `brief.md`
8. `feature-input/.../brief.md`, quando existir
9. `feature-input/.../discovery.md`, quando existir
10. o codigo real do projeto, especialmente uma feature semelhante

## Ordem Padrao de Execucao
Ao orquestrar uma implementacao, siga esta ordem:

1. ler o contexto do projeto
2. ler a entrada da feature
3. classificar o tipo da feature
4. verificar se o contexto esta suficiente
5. escolher a skill principal
6. implementar a feature
7. registrar rota e menu, quando pedido
8. validar aderencia ao mini-core
9. produzir resumo final com arquivos alterados, inferencias e pendencias

## Etapa 1: Ler o Contexto do Projeto
Comece acionando a logica equivalente a `project-context-reader`.

Objetivo desta etapa:
- entender a arquitetura real do mini-core
- identificar a feature mais proxima como referencia
- entender padrao de UI, navegacao, permissao e integracao
- evitar arquitetura paralela

## Etapa 2: Ler a Entrada da Feature
Leia os arquivos da feature dentro de `feature-input/`.

Prioridade:
1. `brief.md`
2. `discovery.md`
3. `acceptance.md`, quando existir
4. prompt complementar do usuario

Se houver tanto `discovery.md` quanto `brief.md`, trate o `brief.md` como contrato principal e o `discovery.md` como contexto de apoio.

## Etapa 3: Classificar o Tipo da Feature
Classifique a implementacao em uma destas categorias principais:

- CRUD inicial
- dashboard
- workflow operacional
- page informativa
- refino visual
- estrutura inicial de feature
- ajuste de navegacao
- validacao final

### Regra
A classificacao deve ser baseada no fluxo principal, e nao apenas no nome da feature.

Exemplos:
- listagem + formulario = `CRUD inicial`
- cards + metricas + graficos = `dashboard`
- etapas + acoes + transicoes = `workflow operacional`

## Etapa 4: Verificar se o Contexto Esta Suficiente
Antes de implementar, avalie se o input realmente permite execucao segura.

Quando necessario, acione `missing-context-check`.

### Deve pausar quando faltar:
- objetivo funcional claro
- fluxo principal
- dados ou campos essenciais
- definicao minima de navegacao
- regra critica de permissao
- contrato de API indispensavel, quando a feature nao puder ser mock-first

### Pode seguir quando:
- a estrutura for administrativa e previsivel
- o projeto tiver padrao semelhante forte
- for seguro usar mock-first
- as lacunas nao impedirem a entrega principal

## Etapa 5: Escolher a Skill Principal
Depois de classificar a feature, escolha a skill principal.

### Mapeamento sugerido
- `CRUD inicial` -> `crud-feature-from-brief`
- `dashboard` -> `dashboard-feature-from-brief`
- `workflow operacional` -> `workflow-feature-from-brief`
- `brief ausente, mas discovery existente` -> `discovery-to-brief`
- `lacuna relevante` -> `missing-context-check`
- `entrada na navegacao` -> complementar com `route-and-menu-register`
- `validacao final` -> complementar com `verify-feature`

### Regra
Esta skill nao substitui as outras; ela decide qual delas lidera a execucao.

## Etapa 6: Definir Estrategia de Implementacao
Antes de gerar codigo, defina se a feature sera:

- mock-first
- integrada com API existente
- apenas visual
- estrutural primeiro, integracao depois

### Regra
- se a integracao nao estiver claramente definida, prefira mock-first
- se houver contrato real confiavel, integre de verdade
- nao invente backend para parecer completo

## Etapa 7: Implementar
Acione a skill principal escolhida e acompanhe se ela respeita:

- estrutura do mini-core
- padrao de UI
- padrao de feature
- padrao de integracao
- escopo definido no brief

Durante a implementacao, garanta:
- composicao local na feature
- components pequenos quando necessario
- mocks isolados quando aplicavel
- navegacao interna coerente
- ausencia de mudancas globais desnecessarias

## Etapa 8: Registrar Rota e Menu
Quando o brief pedir entrada da feature na navegacao:

- acione a logica equivalente a `route-and-menu-register`
- registre a rota no ponto correto
- registre item no menu lateral no padrao existente
- aplique `data.access` ou guard conforme o padrao da feature mais proxima
- nao reorganize o menu global

Se a feature nao precisar entrar na navegacao, nao altere menu nem rotas globais.

## Etapa 9: Verificar Dependencias
Quando a implementacao exigir grafico, exportacao, calendario, utilitarios ou biblioteca adicional:

- inspecione `package.json`
- prefira o que ja existir
- so proponha nova dependencia quando nao houver alternativa adequada

Quando necessario, acione a logica equivalente a `dependency-evaluator`.

## Etapa 10: Validar
Ao final da implementacao, acione a logica equivalente a `verify-feature`.

Valide pelo menos:
- aderencia estrutural
- aderencia visual
- aderencia de navegacao
- coerencia de mocks ou integracao
- conformidade com `definition-of-done.md`

## Etapa 11: Produzir Saida Final
A resposta final deve explicar com clareza:

- o que foi criado
- o que foi alterado
- qual skill principal guiou a implementacao
- quais decisoes foram inferidas
- o que ficou mockado
- o que depende de backend ou confirmacao futura
- quais arquivos foram criados ou modificados
- se a feature esta pronta segundo a definicao minima do mini-core

## Comportamento Esperado em Fluxos com Discovery
Quando houver apenas `discovery.md`:
1. primeiro transforme em brief com `discovery-to-brief`
2. depois valide se o brief ficou suficiente
3. so entao siga para a implementacao

## Comportamento Esperado em Fluxos com Queue
Quando houver `feature-input/_queue.md`:
- leia a ordem definida
- execute uma feature por vez
- respeite dependencias implicitas entre features
- pause apenas a feature bloqueada, sem invalidar as demais
- reporte claramente em qual item da fila esta trabalhando

## Heuristicas Seguras
- Prefira o menor caminho que entregue valor real.
- Prefira mock-first quando a integracao nao estiver definida.
- Prefira copiar o padrao mais proximo do repositorio antes de abstrair.
- Prefira resolver uma feature por completo no escopo atual antes de antecipar futuras expansoes.
- Quando houver varias leituras possiveis, escolha a mais simples e aderente ao mini-core.

## O que esta skill nao deve fazer
- Nao deve inventar escopo adicional.
- Nao deve transformar toda tarefa em bloqueio por pequenas lacunas.
- Nao deve ignorar os docs do projeto.
- Nao deve implementar fora do padrao do mini-core.
- Nao deve criar arquitetura nova por preferencia do agente.
- Nao deve adicionar dependencia nova silenciosamente.
- Nao deve considerar a tarefa pronta sem validar contra `definition-of-done.md`.

## Exemplo de Fluxo Esperado
### Entrada
- `feature-input/contacts/brief.md`

### Orquestracao esperada
1. ler `AGENTS.md` e docs
2. inspecionar feature semelhante
3. classificar como `CRUD inicial`
4. verificar que e seguro seguir com mock-first
5. acionar `crud-feature-from-brief`
6. acionar `route-and-menu-register`
7. acionar `verify-feature`
8. retornar resumo com arquivos alterados e pendencias

## Resultado Esperado
- Fluxo de execucao consistente e previsivel.
- Melhor escolha de skill para cada caso.
- Menos improviso estrutural.
- Features implementadas com mais aderencia ao mini-core.