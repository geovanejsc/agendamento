# workflow-feature-from-brief

## Quando usar
- Quando o `brief.md` descrever uma feature centrada em fluxo, processo ou operacao com etapas bem definidas.
- Quando a experiencia principal envolver:
  - avancar entre etapas
  - executar acoes em sequencia
  - acompanhar status
  - tomar decisoes em pontos do fluxo
  - mover um item de um estado para outro
- Quando a feature representar um processo operacional mais do que um CRUD simples.
- Quando houver um caminho principal de uso com inicio, meio e fim bem identificaveis.

## Quando nao usar
- Quando a feature for principalmente uma listagem com formulario; nesse caso, use `crud-feature-from-brief`.
- Quando a feature for principalmente um painel de indicadores; nesse caso, use `dashboard-feature-from-brief`.
- Quando a solicitacao for apenas uma page informativa simples.
- Quando faltar contexto critico sobre etapas, estados, acoes principais ou regras de transicao e isso impedir uma implementacao segura; nesse caso, use `missing-context-check`.

## Objetivo
- Criar uma feature de fluxo operacional coerente com o mini-core.
- Representar visualmente e funcionalmente o processo principal descrito no brief.
- Organizar estados, etapas, acoes e navegacao de forma clara.
- Entregar uma base evolutiva, normalmente com mock-first quando a integracao nao estiver clara.

## O que esta skill deve entregar
Esta skill deve entregar, dentro do escopo pedido:
- estrutura da feature em `src/app/features/<feature-name>/`
- model da feature, quando fizer sentido
- service da feature
- routes da feature
- page principal ou pages principais do fluxo
- components locais para etapas, status, cards ou secoes do fluxo, quando necessario
- mocks locais, quando aplicavel
- navegacao interna entre estados ou etapas
- acoes principais do fluxo
- estados visuais principais, quando fizer sentido

## Fontes obrigatorias de leitura
Antes de implementar, leia:
1. `AGENTS.md`
2. `docs/feature-conventions.md`
3. `docs/ui-guidelines.md`
4. `docs/navigation-conventions.md`, quando a feature entrar na navegacao
5. `docs/integration-conventions.md`
6. `docs/definition-of-done.md`
7. `feature-input/.../brief.md`
8. `feature-input/.../discovery.md`, quando existir
9. ao menos uma feature semelhante em `src/app/features/...`

## Passos
1. Leia `AGENTS.md` e os docs relevantes.
2. Leia o `brief.md` da feature.
3. Identifique:
   - objetivo funcional do fluxo
   - entidade principal do processo
   - etapas ou estados principais
   - acoes principais em cada etapa
   - transicoes esperadas
   - pontos de decisao
   - necessidade de mock-first ou integracao real
   - necessidade de rota unica ou varias rotas internas
4. Inspecione a feature mais proxima no projeto como referencia.
5. Defina a estrutura minima da feature.
6. Modele primeiro o fluxo principal:
   - qual estado inicial existe
   - quais proximos estados sao possiveis
   - quais acoes movem o fluxo
7. Monte a estrutura base:
   - model
   - service
   - routes
   - pages
   - mocks, quando aplicavel
8. Implemente a page principal ou as pages principais do fluxo.
9. Extraia componentes locais quando a tela crescer demais.
10. Conecte a navegacao interna da feature.
11. Se a feature entrar na navegacao global, acione a logica equivalente a `route-and-menu-register`.
12. Ao final, valide a implementacao contra `definition-of-done.md`.
13. Explique o que foi criado, o que foi inferido e o que ficou pendente.

## Estrutura Recomendada
Quando a feature tiver uma page principal com varios blocos de fluxo, prefira algo como:

```txt
src/app/features/<feature-name>/
  <feature-name>.model.ts
  <feature-name>.service.ts
  <feature-name>.routes.ts
  pages/
    <feature-name>.page.ts
  components/
    <feature-name>-status-card.component.ts
    <feature-name>-stepper.component.ts
    <feature-name>-action-panel.component.ts
    <feature-name>-timeline.component.ts
  mocks/
    <feature-name>.mock.ts
  ```

 Quando o fluxo tiver mais de uma tela clara, tambem pode usar:

```txt

src/app/features/<feature-name>/
  <feature-name>.model.ts
  <feature-name>.service.ts
  <feature-name>.routes.ts
  pages/
    <feature-name>-list.page.ts
    <feature-name>-detail.page.ts
    <feature-name>-form.page.ts
  components/
  mocks/
```

Nem todos os diretorios sao obrigatorios.  
Crie apenas o que o escopo realmente pedir.

## Como classificar uma feature como workflow operacional

Considere que a feature e um workflow quando a experiencia principal envolver:
- etapas sequenciais
- mudanca de status
- acoes que movem o processo
- visualizacao do progresso
- acompanhamento de um item ao longo do fluxo
- validacao ou decisao em pontos especificos

Exemplos comuns:
- historico de conversas com exportacao
- agendamento com estados
- aprovacao de solicitacoes
- atendimento com mudanca de status
- jornada de onboarding operacional

## Estrategia de Implementacao

Antes de gerar codigo, decida se a feature sera:

### Mock-first

Use quando:
- a integracao ou regras do backend nao estiverem claramente definidas
- o objetivo principal for estruturar o fluxo e a UX
- o brief permitir mocks
- for possivel simular o fluxo principal com seguranca

### Integracao real

Use quando:
- houver contrato confiavel
- as transicoes dependerem fortemente do backend real
- a feature nao fizer sentido sem persistencia real
- o projeto ja tiver padrao claro de integracao para esse fluxo

### Regra

Se houver duvida real sobre integracao, prefira mock-first.

## Convencao para Modelagem do Fluxo

Antes de pensar na UI, identifique:
- qual e a entidade principal do fluxo
- quais sao os estados principais
- quais acoes podem acontecer
- quais transicoes sao permitidas
- qual e o caminho principal esperado

### Exemplo de leitura
- item entra em `pendente`
- usuario pode `aprovar` ou `rejeitar`
- se aprovar, vai para `confirmado`
- se rejeitar, vai para `cancelado`

Nem todo workflow precisa de uma maquina de estados formal.  
Na primeira versao, basta deixar o fluxo principal claro, simples e visivel.

## Convencao para Estrutura da Tela

A tela de um workflow deve deixar claro:
1. o que esta sendo acompanhado
2. em que estado atual esta
3. quais proximas acoes sao possiveis
4. qual historico ou contexto existe
5. qual e o proximo passo natural

A ordem visual recomendada pode ser:
1. cabecalho da page
2. resumo do item ou contexto principal
3. status atual
4. acoes principais
5. historico, timeline ou detalhes auxiliares
6. secoes complementares

## Convencao para Status e Etapas

Quando o fluxo tiver estados ou etapas, a UI deve apresentalos de forma clara.

Pode usar:
- badges de status
- cards de estado
- stepper simples
- timeline
- bloco de progresso
- secoes com acoes por etapa

### Priorize
- leitura facil do estado atual
- proximas acoes visiveis
- linguagem objetiva
- minimo de ambiguidade

### Evite
- excesso de estados visuais
- termos tecnicos sem contexto
- stepper decorativo que nao ajuda a entender o fluxo
- processos complicados demais na primeira entrega

## Convencao para Acoes

As acoes principais devem refletir o fluxo real do processo.

Exemplos:
- confirmar
- agendar
- enviar
- exportar
- aprovar
- rejeitar
- cancelar
- avancar etapa

### As acoes devem
- estar ligadas ao estado atual
- aparecer em local previsivel
- usar nomes claros
- respeitar o escopo do brief

### Evite
- muitas acoes competindo ao mesmo tempo
- acoes sem relacao com o estado atual
- esconder a proxima acao natural do usuario

## Convencao para Historico e Timeline

Quando o fluxo tiver historico, interacoes ou mudancas de estado:
- mostre a ordem dos eventos
- priorize leitura temporal clara
- use componentes leves e administrativos
- destaque apenas o que ajuda o usuario a entender o processo

Pode incluir:
- data e hora
- autor ou origem do evento
- tipo do evento
- observacao curta
- status associado

### Evite
- timeline excessivamente detalhada sem valor operacional
- visual pesado
- historico que vira ruido

## Convencao para Listagem + Detalhe em Workflows

Alguns workflows pedem:
- uma listagem principal
- uma tela de detalhe do item
- acoes dentro do detalhe

Quando isso acontecer:
- mantenha a listagem simples
- use o detalhe para concentrar status, historico e acoes
- nao transforme automaticamente em CRUD completo se o brief nao pedir

## Convencao para Service

O service da feature deve centralizar:
- leitura dos itens do fluxo
- leitura do detalhe, quando houver
- acoes do fluxo
- transicoes simuladas ou reais
- mocks ou integracao
- transformacoes pequenas para exibicao

A page deve consumir o service e compor a experiencia.  
Nao espalhe regras de transicao entre template, components e page sem necessidade.

## Convencao para Mocks

Quando a implementacao for mock-first:
- crie `mocks/<feature-name>.mock.ts`
- use dados plausiveis
- represente estados reais do fluxo
- permita simular as acoes principais
- mantenha a migracao futura para API real simples

Pode simular:
- item em estado inicial
- avancos de etapa
- historico basico
- sucesso
- erro controlado

Nao simule motor complexo de processo sem necessidade.

## Convencao para Navegacao Interna

A navegacao interna deve refletir o fluxo principal.

Exemplos:
- listagem -> detalhe
- detalhe -> acao -> novo estado
- page principal -> exportacao -> retorno
- formulario -> salvar -> etapa seguinte ou listagem

A navegacao deve ser:
- previsivel
- orientada ao proximo passo natural
- coerente com o estado atual do fluxo

## Convencao para Formularios dentro de Workflows

Se o workflow incluir formulario:
- trate o formulario como parte do fluxo, nao como CRUD isolado
- mantenha os campos ligados ao objetivo da etapa
- destaque o CTA principal da etapa
- mantenha o retorno e cancelamento claros

## Convencao para Estados Visuais

Quando fizer sentido, considere:
- carregando
- vazio
- preenchido
- erro simples
- estado atual do fluxo
- estado final ou terminal, quando relevante

O usuario deve conseguir entender rapidamente se:
- ainda ha algo a fazer
- o processo foi concluido
- ha bloqueio ou pendencia

## Convencao para Exportacao ou Acoes Especiais

Se o workflow incluir algo como:
- exportar PDF
- gerar comprovante
- reenviar comunicacao
- confirmar acao irreversivel

Entregue apenas se isso estiver claro no brief.  
Nao antecipe acoes especiais sem pedido explicito.

## Permissao e Acesso

Quando o projeto usar controle de acesso:
- siga o padrao da feature mais proxima
- reaproveite `data.access` ou guard equivalente
- nao invente nova estrategia de permissao

Se a permissao nao estiver clara e isso for bloqueante, encaminhe para `missing-context-check`.

## Heuristicas Seguras

- Se houver duvida entre um fluxo muito completo e um fluxo principal bem resolvido, prefira o fluxo principal.
- Se o workflow tiver varias ideias futuras, entregue apenas o caminho central da primeira versao.
- Se a feature misturar historico, acoes e detalhe, concentre a experiencia no estado atual e na proxima acao natural.
- Se a integracao nao estiver definida, prefira mock-first.
- Se a tela ficar grande demais, extraia components locais por responsabilidade.

## O que esta skill nao deve fazer

- Nao deve transformar workflow em CRUD completo sem necessidade.
- Nao deve criar uma maquina de estados sofisticada sem pedido claro.
- Nao deve inventar regras de transicao sem base no brief.
- Nao deve espalhar logica de fluxo por muitos arquivos sem criterio.
- Nao deve adicionar dependencia nova silenciosamente.
- Nao deve considerar a feature pronta sem validar contra `definition-of-done.md`.

## Exemplo de Fluxo Esperado

### Entrada

Brief descrevendo:
- historico de conversas do WhatsApp
- listagem de conversas
- detalhe da conversa agrupado por dia
- botao para exportar PDF
- mock-first

### Saida esperada
- feature criada
- listagem inicial implementada, se o brief pedir
- tela principal ou detalhe do fluxo implementado
- historico agrupado visualmente
- acao principal de exportar visivel
- mocks locais criados
- navegacao interna funcionando
- rota e menu registrados, se o escopo pedir
- resumo final com inferencias e pendencias

## Resultado Esperado

- Feature de workflow coerente com o mini-core.
- Fluxo principal claro e navegavel.
- Estados e acoes organizados com boa legibilidade.
- Base pronta para evoluir com integracao real, novas etapas e refinamentos futuros.



