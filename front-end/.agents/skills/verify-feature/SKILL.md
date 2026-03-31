# verify-feature

## Quando usar
- Quando uma feature, page ou fluxo ja tiver sido implementado e for preciso validar se esta coerente com o mini-core.
- Quando a tarefa pedir revisar se a implementacao ficou pronta.
- Quando uma skill de criacao terminar e for necessario validar a entrega contra os docs do projeto.
- Quando houver duvida se a feature realmente atende ao escopo pedido.
- Quando for preciso confirmar aderencia estrutural, visual, navegacional e de integracao.

## Quando nao usar
- Quando ainda nao existe implementacao suficiente para revisar.
- Quando a tarefa for apenas levantar contexto do projeto; nesse caso, use `project-context-reader`.
- Quando a tarefa ainda estiver bloqueada por falta de contexto; nesse caso, use `missing-context-check`.
- Quando a solicitacao for somente criar um `brief.md` ou organizar discovery.

## Objetivo
- Verificar se a implementacao realmente atende ao escopo pedido.
- Validar aderencia ao mini-core antes de considerar a tarefa pronta.
- Detectar lacunas, incoerencias e pendencias relevantes.
- Separar o que esta pronto do que ainda precisa de ajuste.

## O que esta skill deve verificar
Esta skill deve verificar, no minimo:

- aderencia estrutural da feature
- aderencia visual ao mini-core
- aderencia de navegacao
- coerencia de mocks ou integracao
- coerencia com o brief
- coerencia com a `definition-of-done.md`
- pendencias que ainda impedem considerar a entrega pronta

## Fontes obrigatorias de leitura
Antes de validar, leia:
1. `AGENTS.md`
2. `docs/feature-conventions.md`
3. `docs/ui-guidelines.md`
4. `docs/navigation-conventions.md`, quando houver navegacao
5. `docs/integration-conventions.md`, quando houver dados ou API
6. `docs/definition-of-done.md`
7. `feature-input/.../brief.md`, quando existir
8. `feature-input/.../discovery.md`, quando ajudar a entender o escopo
9. os arquivos reais alterados na feature
10. ao menos uma feature semelhante no projeto, quando isso ajudar na comparacao

## Passos
1. Leia `AGENTS.md` e os docs relevantes.
2. Leia o `brief.md` da feature, quando existir.
3. Identifique o que era esperado no escopo.
4. Inspecione a implementacao real.
5. Compare implementacao e escopo.
6. Verifique aderencia estrutural.
7. Verifique aderencia visual.
8. Verifique navegacao e rotas, quando aplicavel.
9. Verifique mocks ou integracao, quando aplicavel.
10. Compare o resultado com a `definition-of-done.md`.
11. Liste o que esta correto.
12. Liste o que ainda esta faltando.
13. Classifique a entrega como:
   - pronta
   - pronta com pendencias explicitas
   - parcialmente pronta
   - nao pronta

## Eixos de Validacao

### 1. Escopo
Verifique:
- a feature entregue corresponde ao que foi pedido?
- o fluxo principal foi implementado?
- o que estava fora de escopo foi respeitado?
- houve crescimento indevido da feature?

### 2. Estrutura
Verifique:
- a feature foi criada em `src/app/features/<feature-name>/`?
- a estrutura esta coerente com o tipo da feature?
- model, service, routes e pages estao organizados corretamente?
- components locais foram usados quando necessario?
- nao foi criada arquitetura paralela?

### 3. UI
Verifique:
- a tela parece nativa do sistema?
- respeita PrimeNG + Tailwind + `surface-*`?
- a hierarquia visual esta clara?
- a densidade esta adequada?
- a interface funciona em dark mode compativel com `.app-dark`?
- nao ha um subdesign system paralelo dentro da feature?

### 4. Navegacao
Quando aplicavel, verifique:
- a rota principal foi registrada corretamente?
- as rotas locais da feature estao corretas?
- o item de menu foi adicionado, quando pedido?
- `routerLink` funciona?
- guards e `data.access` seguem o padrao do projeto?
- a feature abre dentro do layout correto?
- os CTAs internos navegam corretamente?

### 5. Integracao
Quando aplicavel, verifique:
- a feature esta claramente em modo mock-first ou integracao real?
- o service concentra dados e integracao?
- a page esta desacoplada dos detalhes de API?
- mocks estao isolados em `mocks/`, quando existirem?
- contratos nao foram inventados sem base?
- a migracao futura para API real parece simples?

### 6. Estados da Interface
Quando fizer sentido, verifique:
- estado vazio
- estado preenchido
- loading simples
- erro simples
- estado atual do fluxo, quando a feature for workflow

Nao e obrigatorio que toda feature tenha todos os estados complexos implementados, mas os estados essenciais devem ter sido considerados.

### 7. Coesao
Verifique:
- a page esta concentrando coisa demais?
- a logica esta espalhada sem criterio?
- o service esta focado?
- a feature esta facil de entender e evoluir?

## Como decidir o status final

### Pronta
Use quando:
- o fluxo principal foi entregue
- a estrutura esta coerente
- a UI esta aderente
- navegacao e integracao foram tratadas corretamente dentro do escopo
- a `definition-of-done.md` foi atendida

### Pronta com pendencias explicitas
Use quando:
- o principal esta funcional
- as pendencias nao quebram o objetivo central
- os pontos faltantes estao claramente documentados
- a feature pode seguir para proxima etapa com transparencia

### Parcialmente pronta
Use quando:
- parte relevante do fluxo foi entregue
- ainda faltam pontos importantes do escopo
- a feature ainda nao deve ser considerada concluida

### Nao pronta
Use quando:
- o fluxo principal nao funciona
- a navegacao principal nao foi conectada corretamente
- a estrutura diverge do mini-core de forma importante
- a UI ou integracao ainda estao inconsistentes com o projeto
- a `definition-of-done.md` nao foi atingida

## Formato de Resposta Esperado
A saida deve conter estes blocos:

### 1. O que foi validado
- arquivos ou partes da feature analisadas
- escopo considerado

### 2. O que esta correto
- pontos aderentes ao mini-core
- pontos aderentes ao brief

### 3. O que ainda falta ou precisa ajuste
- lacunas reais
- problemas relevantes
- divergencias com o escopo ou com os docs

### 4. Classificacao final
- pronta
- pronta com pendencias explicitas
- parcialmente pronta
- nao pronta

### 5. Proximos ajustes recomendados
- lista curta e objetiva do que resolver primeiro, quando houver algo pendente

## Heuristicas Seguras
- Verifique primeiro o fluxo principal, depois o acabamento.
- Nao marque como pronta apenas porque a UI renderiza.
- Nao marque como nao pronta por detalhes pequenos que nao comprometem o objetivo central.
- Distingua acabamento futuro de falha estrutural real.
- Use a `definition-of-done.md` como criterio final, nao apenas impressao subjetiva.

## O que esta skill nao deve fazer
- Nao deve reimplementar a feature inteira.
- Nao deve levantar lacunas irrelevantes.
- Nao deve ignorar o escopo definido no brief.
- Nao deve chamar de pronta uma entrega que ainda nao fecha o fluxo principal.
- Nao deve confundir sugestao de melhoria futura com bloqueio real da entrega.

## Exemplo de Fluxo Esperado

### Entrada
Feature `contacts` ja implementada com:
- listagem
- formulario
- rota `/contacts`
- rota `/contacts/new`
- item no menu lateral
- mocks locais

### Validacao esperada
- comparar com o brief
- verificar estrutura da feature
- verificar UI
- verificar navegacao
- verificar mocks
- comparar com `definition-of-done.md`

### Saida esperada
- lista clara do que esta correto
- lista clara do que ainda falta
- classificacao objetiva da entrega
- proximos ajustes prioritarios, se houver

## Resultado Esperado
- Revisao objetiva e confiavel da feature.
- Menos risco de considerar algo pronto antes da hora.
- Melhor alinhamento entre implementacao real e o mini-core.
- Transparencia sobre o que esta concluido e o que ainda depende de ajuste.