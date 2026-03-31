# feature-conventions.md

Este documento define como novas features devem ser estruturadas, organizadas e evoluidas dentro deste mini-core.

## Objetivo
- Garantir consistencia entre features novas.
- Reduzir improviso estrutural durante geracao assistida.
- Facilitar evolucao futura sem criar arquitetura paralela.
- Fazer com que cada feature seja localmente coesa e globalmente previsivel.

## Principio Geral
Cada feature deve nascer de forma simples, local e aderente ao padrao real do repositorio.

A regra principal e:
- tudo o que pertence claramente a uma feature deve ficar dentro da propria feature
- apenas infraestrutura transversal deve ir para `src/app/core`

## Localizacao
Toda nova feature deve ser criada em:

`src/app/features/<feature-name>/`

O nome da feature deve ser:
- claro
- orientado ao dominio ou capacidade
- curto o suficiente para leitura facil
- consistente com a navegacao e com o nome da rota

Exemplos:
- `contacts`
- `users`
- `appointments`
- `email-templates`

Evite nomes:
- genericos demais
- tecnicos demais
- orientados a implementacao interna
- com abreviacoes pouco obvias

## Estrutura Minima
Toda feature deve ter, no minimo, os arquivos abaixo quando fizer sentido no escopo:

- `<feature-name>.model.ts`
- `<feature-name>.service.ts`
- `<feature-name>.routes.ts`

Quando a implementacao exigir interface visual ou fluxo interno, a feature tambem pode conter:

- `pages/`
- `components/`
- `mocks/`
- `utils/`
- `types/`

## Estrutura Recomendada por Tipo de Feature

### 1. Feature simples de page unica
Use quando a feature for pequena e tiver uma unica page principal.

Estrutura sugerida:

```txt
src/app/features/<feature-name>/
  <feature-name>.model.ts
  <feature-name>.service.ts
  <feature-name>.routes.ts
  <feature-name>.page.ts

```

### 2. Feature com mais de uma page

Use quando houver listagem, formulario, detalhe ou etapas internas.

Estrutura sugerida:

```txt
src/app/features/<feature-name>/
  <feature-name>.model.ts
  <feature-name>.service.ts
  <feature-name>.routes.ts
  pages/
    <feature-name>-list.page.ts
    <feature-name>-form.page.ts

```

### 3. Feature com UI mais densa

Use quando a page ficar grande e exigir blocos visuais reutilizados apenas dentro da propria feature.

Estrutura sugerida:

``` txt 

  src/app/features/<feature-name>/
  <feature-name>.model.ts
  <feature-name>.service.ts
  <feature-name>.routes.ts
  pages/
    <feature-name>-list.page.ts
    <feature-name>-form.page.ts
  components/
    <feature-name>-filters.component.ts
    <feature-name>-summary-card.component.ts

```
### 4. Feature mock-first

Use quando a integracao ainda nao estiver definida.

Estrutura sugerida:
``` txt 
src/app/features/<feature-name>/
  <feature-name>.model.ts
  <feature-name>.service.ts
  <feature-name>.routes.ts
  pages/
    <feature-name>-list.page.ts
    <feature-name>-form.page.ts
  mocks/
    <feature-name>.mock.ts
```

### Convencao para CRUDs

Quando a feature representar um CRUD administrativo, prefira separar claramente:

listagem
formulario
model
service
routes

Estrutura recomendada:

``` txt 

src/app/features/<feature-name>/
  <feature-name>.model.ts
  <feature-name>.service.ts
  <feature-name>.routes.ts
  pages/
    <feature-name>-list.page.ts
    <feature-name>-form.page.ts
  mocks/
    <feature-name>.mock.ts
  components/

  ```

  ### Regra para CRUD inicial

### Na primeira versao de um CRUD, priorize:

- listagem
- acao principal de novo cadastro
- formulario
- navegacao entre listagem e formulario
- estado vazio
- loading simples quando necessario

Nao implemente filtros avancados, paginação complexa, bulk actions ou edicao/exclusao sem pedido claro.

### Convencao para Pages

As pages devem:

- representar uma tela ou rota clara
- ser enxutas
- concentrar composicao, nao excesso de detalhe visual
- delegar blocos grandes para components/ locais

Uma page pode conter:

- estado local com signals
- interacao com service da feature
- navegacao local
- composicao dos componentes da propria feature

Uma page nao deve:

- carregar responsabilidade de infraestrutura transversal
- duplicar regra global de layout
- concentrar markup excessivo sem necessidade
- misturar detalhes demais de dados, UI e fluxo se isso puder ser separado localmente
- Convencao para Components Locais

Use components/ dentro da propria feature quando:

- o template da page crescer demais
- houver blocos visuais reutilizados dentro da feature
- houver partes que merecam leitura separada

Exemplos de componentes locais:

- filtros
- cards-resumo
- tabelas locais
- secoes de formulario
- headers especificos da feature
- estados vazios especificos

Nao mova automaticamente componentes locais para uma camada compartilhada.

So considere isso quando:

- houver reutilizacao real em mais de uma feature
- o padrao estiver validado
- fizer sentido para a direcao do mini-core
- Convencao para Services

Cada feature pode ter um service proprio quando houver:

- acesso a dados
- mock data
- transformacao leve
- orquestracao do fluxo da feature

O service da feature deve:

- ser focado na feature
- manter responsabilidade clara
- evitar acoplamento com detalhes globais desnecessarios

Prefira:

- signals para estado local simples
- service para dados, integracao e fluxo

Nao transforme o service em deposito generico de funcoes sem coesao.

### Convencao para Models

O arquivo `<feature-name>.model.ts` deve concentrar os tipos principais da feature.

Pode conter:

- interfaces
- types
- enums pequenos relacionados ao dominio da feature

Evite:

- misturar tipos de varias features
- criar tipos globais sem necessidade
- espalhar tipos pequenos sem criterio

 Quando o volume crescer muito, considere types/ dentro da propria feature.

### Convencao para Mocks

Use mocks/ quando:

- nao houver backend pronto
- o contrato ainda nao estiver fechado
- a entrega inicial for visual ou mock-first

Os mocks devem:

- representar dados plausiveis
- servir para renderizar os estados principais
- deixar claro que a integracao real ainda entra depois

Nao invente comportamento complexo de backend dentro do mock.

### Convencao para Utils

Use utils/ apenas quando houver utilitarios claramente locais da feature.

Exemplos:

- formatacao interna da feature
- mapeamentos pequenos
- helpers de exibicao

Nao crie utils/ por habito.
So use quando houver ganho real de organizacao.

### Rotas da Feature

Cada feature deve ter seu proprio arquivo de rotas:

`<feature-name>.routes.ts`

As rotas locais da feature devem:

- refletir o fluxo real da feature
- ser simples
- seguir o padrao ja usado no projeto

Exemplos convencionais:

'' para listagem principal
'new' para novo cadastro
':id/edit' para edicao futura
':id' para detalhe, se fizer sentido

Nao crie rotas desnecessarias na primeira versao.

### Relacao com o Layout Global

A feature deve se encaixar no layout atual do sistema.
Ela nao deve:

- recriar shell de pagina
- alterar sidebar, topbar ou footer
- reconfigurar auth ou guards por conta propria
- introduzir padrao alternativo de layout

Se a feature precisar entrar na navegacao, isso deve ser feito de forma minima e localizada, seguindo o padrao existente.

### Regras de Crescimento

Uma feature deve crescer de forma progressiva.

Ordem preferivel:

- estrutura minima
- page funcional
- navegacao interna
- mocks ou integracao
- refinamento visual
- estados adicionais
-  evolucao futura de edit, delete, filtros, detalhes

Evite criar estrutura “para um futuro talvez”.
Crie apenas o que o escopo atual pede.

### O que evitar

Evite:

- criar abstracoes cedo demais
- mover coisas para compartilhamento global sem necessidade
- inventar endpoints
- misturar responsabilidades de varias features
- crescer uma page ate ela virar um bloco ilegivel
- criar arquitetura paralela ao padrao atual do mini-core
- Regra de Decisao

Ao criar uma feature nova, sempre prefira:

- copiar o padrao mais proximo do repositorio
- adaptar localmente
- manter a feature coesa
- adiar abstrações globais
- Resultado Esperado

Ao final, uma feature bem criada neste mini-core deve ser:

- facil de localizar
- facil de entender
- facil de evoluir
- consistente com o restante do projeto
- segura para crescer sem quebrar a espinha do mini-core