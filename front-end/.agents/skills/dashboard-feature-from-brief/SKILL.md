# dashboard-feature-from-brief

## Quando usar
- Quando o `brief.md` descrever uma feature focada em visualizacao, sintese e acompanhamento de indicadores.
- Quando a tela principal precisar exibir:
  - cards de resumo
  - metricas
  - graficos
  - tabelas resumidas
  - comparativos
  - filtros de periodo ou contexto
- Quando a feature for principalmente analitica ou gerencial, e nao um CRUD tradicional.
- Quando o objetivo principal for ajudar o usuario a acompanhar o estado do negocio ou da operacao.

## Quando nao usar
- Quando a feature for principalmente uma listagem com formulario; nesse caso, use `crud-feature-from-brief`.
- Quando a feature representar um fluxo com etapas, transicoes e acoes sequenciais; nesse caso, use `workflow-feature-from-brief`.
- Quando a solicitacao for apenas uma page informativa simples sem indicadores reais.
- Quando faltar contexto critico sobre metricas, blocos principais ou comportamento minimo da tela e isso impedir uma implementacao segura; nesse caso, use `missing-context-check`.

## Objetivo
- Criar uma feature de dashboard coerente com o mini-core.
- Organizar indicadores e blocos visuais com boa hierarquia.
- Entregar uma tela clara, util e pronta para evoluir.
- Separar corretamente estrutura visual, dados e possivel integracao.

## O que esta skill deve entregar
Esta skill deve entregar, dentro do escopo pedido:
- estrutura da feature em `src/app/features/<feature-name>/`
- model da feature, quando fizer sentido
- service da feature
- routes da feature
- page principal do dashboard
- components locais, quando o dashboard exigir blocos visuais separados
- mocks locais, quando aplicavel
- filtros basicos, quando fizerem parte do brief
- cards, graficos, tabelas ou blocos principais descritos no brief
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
10. `package.json`, quando o dashboard depender de biblioteca de grafico ou recurso visual especializado

## Passos
1. Leia `AGENTS.md` e os docs relevantes.
2. Leia o `brief.md` da feature.
3. Identifique:
   - objetivo funcional do dashboard
   - publico da tela
   - metricas principais
   - cards esperados
   - graficos esperados
   - filtros esperados
   - tabelas ou blocos auxiliares
   - estrategia de mock-first ou integracao real
4. Inspecione a feature mais proxima no projeto como referencia.
5. Verifique se o projeto ja possui biblioteca de grafico adequada.
6. Defina a estrutura minima da feature.
7. Monte primeiro a hierarquia macro da tela.
8. Depois implemente os blocos principais:
   - cabecalho
   - filtros
   - cards de resumo
   - graficos
   - tabelas ou listas auxiliares
9. Extraia componentes locais quando a page crescer demais.
10. Se a feature entrar na navegacao global, acione a logica equivalente a `route-and-menu-register`.
11. Ao final, valide a implementacao contra `definition-of-done.md`.
12. Explique o que foi criado, o que foi inferido e o que ficou pendente.

## Estrutura Recomendada
Quando o dashboard tiver varios blocos, prefira algo como:

```txt
src/app/features/<feature-name>/
  <feature-name>.model.ts
  <feature-name>.service.ts
  <feature-name>.routes.ts
  pages/
    <feature-name>.page.ts
  components/
    <feature-name>-summary-card.component.ts
    <feature-name>-chart-block.component.ts
    <feature-name>-filter-bar.component.ts
  mocks/
    <feature-name>.mock.ts
 ```
Nem todos os diretorios sao obrigatorios.
Crie apenas o que o escopo pedir.

### Como classificar uma feature como dashboard

Considere que a feature e um dashboard quando a tela for centrada em:

- leitura de indicadores
- acompanhamento de estado
- comparacao de metricas
- visao consolidada
- resumo operacional ou gerencial

Mesmo que existam:

- filtros
- tabelas auxiliares
- pequenos atalhos de acao

Se o centro da experiencia for sintese visual, trate como dashboard.

### Estrategia de Implementacao

Antes de gerar codigo, decida se a feature sera:

Mock-first

Use quando:

-   a origem dos dados nao estiver claramente definida
-   o objetivo principal for estruturar a tela
-   o dashboard puder ser validado visualmente primeiro
-   o brief permitir ou sugerir mock
-   Integracao real

Use quando:

houver contrato ou fonte de dados confiavel
a feature depender de dados reais para cumprir o objetivo principal
o projeto ja tiver padrao claro para essa integracao
Regra

Se houver duvida real sobre integracao, prefira mock-first.

### Convencao para a Estrutura da Tela

Um dashboard deve seguir, quando fizer sentido, esta ordem:

- cabecalho da page
- contexto curto da tela
- filtros principais
- cards de resumo
- blocos analiticos principais
- tabelas ou listas auxiliares
- estados vazios ou mensagens contextuais, quando necessario

O dashboard deve ser legivel primeiro no nivel macro.

O usuario precisa entender rapidamente:

- o que esta vendo
- qual periodo ou contexto esta ativo
- quais numeros importam
- onde aprofundar a leitura
- Convencao para Cabecalho

O cabecalho deve conter:

- titulo claro
- subtitulo curto, quando necessario
- contexto do dashboard
- acao principal, apenas se fizer sentido

Evite transformar o topo em um bloco pesado ou promocional.

### Convencao para Cards de Resumo

Os cards de resumo devem:

- destacar poucas metricas relevantes
- usar linguagem clara
- ter leitura rapida
- manter consistencia visual com o restante do sistema

Priorize:

- numeros principais
- legenda curta
- comparativo ou contexto secundario, quando fizer sentido

Evite:

- cards demais
- informacao demais dentro de cada card
- excesso de decoracao
- competir visualmente com todos os outros blocos
- Convencao para Graficos

Graficos devem existir apenas quando ajudarem a interpretar melhor os dados.

Priorize

- poucos graficos por tela
- tipos de grafico coerentes com a informacao
- leitura clara
- legenda simples
- contexto visivel
- Evite
- graficos por decoracao
- muitos tipos visuais diferentes na mesma tela
- excesso de series ou categorias
- blocos visuais que exigem muito esforco para entender
- Regra

Se o brief nao justificar claramente o grafico, prefira tabela resumida ou cards.

# Dependencias para Graficos

Antes de usar biblioteca nova:

- inspecione package.json
- prefira a biblioteca ja existente no projeto
- so proponha nova dependencia quando nao houver alternativa adequada
- 
- Nao adicione biblioteca nova silenciosamente.

### Convencao para Filtros

Filtros so devem existir quando ajudarem de verdade a leitura do dashboard.

Filtros comuns:

- periodo
- status
- unidade
- canal
- categoria
- Os filtros devem
- ser poucos e objetivos
- ficar claramente posicionados
- refletir o escopo do dashboard
- atualizar a leitura de forma previsivel
- Evite
- barra de filtros exagerada
- filtros que nao alteram nada importante
- configuracoes avancadas sem pedido claro
- Convencao para Tabelas ou Blocos Auxiliares

Quando houver tabela ou lista auxiliar:

- use para complementar os indicadores
- mantenha poucas colunas
- foque em leitura rapida
- evite transformar o dashboard em CRUD disfarçado

Esses blocos podem servir para:

- top itens
- ultimos registros
- ranking
- resumo por categoria
- excecoes ou alertas
- Convencao para Estados Visuais

Quando fizer sentido, considere:

- carregando
- vazio
- preenchido
- erro simples
- Em dashboards

O estado vazio deve:

- explicar a ausencia de dados
- manter o tom do sistema
- orientar a proxima acao natural, quando houver

Nao use dashboard vazio com blocos quebrados ou placeholders confusos.

### Convencao para o Service

O service da feature deve centralizar:

- origem dos dados do dashboard
- filtros aplicados, quando fizer sentido
- mocks ou integracao
- pequenas transformacoes para exibicao

A page deve consumir o service e compor os blocos visuais.
Nao concentre logica de dados diretamente no template ou espalhada entre muitos componentes.

### Convencao para Mocks

Quando a implementacao for mock-first:

crie `mocks/<feature-name>.mock.ts`
- use dados plausiveis
- cubra os blocos principais da tela
- represente os cenarios mais importantes da feature
- mantenha a migracao futura para API real simples

Nao simule motor analitico complexo sem necessidade.

### Convencao para Transformacao de Dados

Transformacoes pequenas e locais podem acontecer no service.

Exemplos:

- consolidar totais
- preparar series para grafico
- normalizar labels
- converter dados em cards resumidos

Evite:

- criar camada complexa demais para um dashboard simples
- espalhar transformacoes pequenas por muitos arquivos
- esconder demais como os dados chegam na interface
- Convencao para Layout e Densidade

Dashboards devem ter densidade moderada.

Priorize:

- blocos bem separados
- ritmo visual consistente
- poucas cores de destaque
- hierarquia clara
- leitura por escaneamento

Evite:

- mosaico de widgets
- muitos cards, graficos e listas competindo ao mesmo tempo
- dashboard que parece um painel de monitoramento tecnico sem necessidade
- Navegacao e Acoes

Se houver acoes dentro do dashboard:

elas devem ser secundarias ao objetivo principal da leitura
devem estar claramente posicionadas
nao devem roubar o foco dos indicadores

Se a feature entrar na navegacao global:

- registre rota principal
- registre item de menu lateral
- siga o padrao do projeto para routerLink, guard e data.access
- Permissao e Acesso

Quando o projeto usar controle de acesso:

siga o padrao da feature administrativa ou analitica mais proxima
reaproveite data.access ou guard equivalente
nao invente nova estrategia de permissao

Se a permissao nao estiver clara e isso for bloqueante, encaminhe para missing-context-check.

### Heuristicas Seguras
- Se houver duvida entre mais blocos e mais clareza, prefira mais clareza.
- Se o brief citar muitas metricas, entregue primeiro as mais importantes.
- Se o projeto nao tiver biblioteca de grafico adequada, nao improvise com dependencia silenciosa.
- Se o grafico nao trouxer ganho claro, prefira cards ou tabela simples.
- Se o dashboard parecer misturar muita operacao com analise, mantenha o foco no resumo e deixe o restante fora de escopo inicial.
- O que esta skill nao deve fazer
- Nao deve transformar dashboard em CRUD disfarçado.
- Nao deve criar muitos blocos sem narrativa.
- Nao deve inventar metricas sem base no brief.
- Nao deve adicionar biblioteca nova silenciosamente.
- Nao deve criar arquitetura paralela.
- Nao deve considerar a feature pronta sem validar contra definition-of-done.md.
- Exemplo de Fluxo Esperado
- Entrada

Brief descrevendo:

- dashboard da padaria
- cards com faturamento, pedidos e ticket medio
- grafico de vendas por dia
- lista de produtos mais vendidos
- filtro de periodo
- mock-first
- Saida esperada
- feature de dashboard criada
- page principal criada
- cards principais implementados
- grafico implementado com a biblioteca ja existente, se houver
- lista auxiliar implementada
- filtro principal implementado
- mocks locais criados
- rota e menu registrados, se o escopo pedir
- resumo final com inferencias e pendencias
### Resultado Esperado
-  Dashboard coerente com o mini-core.
-  Hierarquia visual clara.
-  Indicadores organizados com boa leitura.
-  Estrutura pronta para evoluir com filtros, integracao real e novos blocos.
    