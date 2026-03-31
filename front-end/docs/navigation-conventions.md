# navigation-conventions.md

Este documento define como novas features devem entrar na navegacao do sistema, tanto em rotas quanto em menu lateral, sem quebrar o padrao atual do mini-core.

## Objetivo
- Garantir consistencia ao registrar novas rotas.
- Garantir consistencia ao adicionar novas entradas no menu lateral.
- Evitar mudancas globais desnecessarias no layout.
- Fazer com que cada feature entre na navegacao de forma previsivel e localizada.

## Principio Geral
A navegacao deve crescer de forma incremental e conservadora.

A regra principal e:
- toda nova feature deve se encaixar no padrao de navegacao ja existente
- nao reorganize a estrutura global para acomodar uma unica feature
- registre apenas o necessario para a feature funcionar

## Prioridade de Analise
Antes de registrar qualquer nova feature na navegacao:

1. Inspecione onde as rotas globais sao definidas.
2. Inspecione como as rotas de outras features foram conectadas.
3. Inspecione onde o menu lateral e montado.
4. Inspecione como label, icon, `routerLink`, guard e `data.access` sao definidos.
5. Reproduza o padrao existente antes de propor qualquer variacao.

## Regra Geral de Navegacao
Ao adicionar uma nova feature:

- crie as rotas locais da propria feature
- conecte a feature ao ponto correto das rotas do app
- adicione item de menu somente quando isso fizer parte do escopo
- mantenha a mudanca pequena, localizada e aderente ao padrao ja existente

## Rotas Globais vs Rotas Locais

### Rotas globais
Sao as rotas que conectam a feature ao app.

Normalmente sao responsaveis por:
- incluir a feature no fluxo principal do sistema
- aplicar guard global quando necessario
- conectar a feature ao layout existente

### Rotas locais da feature
Sao as rotas internas da propria feature.

Devem ficar no arquivo:

`src/app/features/<feature-name>/<feature-name>.routes.ts`

Essas rotas representam o fluxo interno da feature, por exemplo:
- listagem
- novo cadastro
- edicao
- detalhe

## Convencao de Paths
Os paths devem ser:
- curtos
- legiveis
- coerentes com o dominio
- coerentes com o nome da feature

Exemplos bons:
- `contacts`
- `users`
- `appointments`
- `email-templates`

Evite:
- nomes tecnicos demais
- paths muito longos
- verbos quando o recurso pode ser expresso como entidade
- inconsistencias de plural e singular sem criterio

## Convencao para Rotas Internas da Feature
Quando a feature tiver fluxo interno, prefira paths convencionais.

Exemplos:
- `''` para listagem principal
- `'new'` para criacao
- `':id/edit'` para edicao
- `':id'` para detalhe, quando fizer sentido

### Regras
- nao crie todas as rotas futuras de uma vez sem necessidade
- implemente apenas as rotas exigidas pelo escopo atual
- se a primeira versao for apenas listagem + formulario, mantenha apenas isso

## Convencao de Nomeacao
A feature deve ter coerencia entre:
- nome da pasta
- nome da rota
- label de menu
- contexto de negocio

Exemplo coerente:
- pasta: `contacts`
- rota: `/contacts`
- label de menu: `Contatos`

## Registro no Menu Lateral
Uma feature so deve entrar no menu lateral quando isso fizer parte do escopo do pedido.

Ao adicionar um item no menu:
- siga o mesmo formato estrutural usado hoje no projeto
- reuse o mesmo padrao de grupos, itens, labels e icones
- mantenha a ordem e organizacao atual do menu
- nao reorganize outros itens sem pedido explicito

## Estrutura do Item de Menu
Ao registrar um novo item, observe e reaplique o padrao existente do projeto.

Normalmente deve haver:
- `label`
- `icon`
- `routerLink`
- `canActivate`, quando aplicavel
- `data.access`, quando aplicavel

## Regra para Icones
Ao escolher icone para uma nova feature:
- siga o padrao visual ja usado no menu
- prefira icones claros e previsiveis
- mantenha consistencia com outras features administrativas

Evite:
- icones muito conceituais
- mudanca de estilo entre itens
- excesso de criatividade sem necessidade

## Guards e Controle de Acesso
Quando a navegacao atual usar guards ou `data.access`, siga exatamente o padrao existente.

### Regras
- nao crie uma nova estrategia de permissao para uma unica feature
- reuse o guard ja usado no app
- reuse o formato de `data.access` da feature administrativa mais proxima
- se houver duvida real sobre quem pode acessar, pause e sinalize a lacuna

## Quando Registrar `data.access`
Registre `data.access` quando:
- esse padrao ja existir no projeto
- a feature for administrativa e exigir restricao semelhante a outras features

Nao invente regras novas sem base.

## Lazy Loading e Padrao de Registro
Se o projeto usar lazy loading para features, respeite esse padrao.

Se o projeto usar rotas filhas dentro do `AppLayout`, respeite esse padrao.

A regra principal e:
- encaixar a feature no fluxo ja existente
- nao mudar o mecanismo global de roteamento para acomodar uma unica implementacao

## Relacao com o Layout
Toda nova rota deve se encaixar no layout atual.

Nao faca a feature:
- recriar o shell do app
- montar propria sidebar
- montar propria topbar
- trocar container global
- alterar footer ou estrutura principal

A navegacao da feature deve aproveitar o layout existente.

## Navegacao Interna da Feature
Quando houver botao principal ou CTA interno, ele deve apontar para a rota natural seguinte.

Exemplos:
- da listagem para `new`
- do formulario para voltar para a listagem
- do cancelar para a rota principal da feature

A navegacao interna deve ser:
- simples
- previsivel
- orientada ao fluxo principal

## Breadcrumb e Contexto de Tela
Se o projeto ja usar breadcrumb ou algum mecanismo equivalente, siga o padrao existente.

Se o projeto nao usar, nao invente breadcrumb por feature sem pedido explicito.

## Ordem de Crescimento da Navegacao
Ao evoluir uma feature, siga preferencialmente esta ordem:

1. rota principal da feature
2. entrada no menu, se pedida
3. rota interna de criacao
4. rotas futuras como edicao ou detalhe, se o escopo pedir

Evite antecipar navegacao futura sem necessidade atual.

## O que evitar
Evite:
- criar rota sem conectar ao fluxo real do app
- adicionar menu sem rota funcional
- criar itens de menu duplicados
- reorganizar o menu inteiro
- criar estrutura nova de permissao
- mudar o layout global para encaixar uma feature
- criar rotas demais na primeira entrega

## Checklist Antes de Finalizar
Antes de considerar a navegacao pronta, verifique:

- a feature foi conectada ao ponto correto das rotas do app?
- o path segue o padrao do projeto?
- a feature tem rotas locais coerentes?
- o item de menu segue o padrao existente?
- o `routerLink` esta correto?
- guards e `data.access` seguem o padrao atual?
- a feature abre dentro do layout certo?
- os CTAs internos navegam corretamente?

## Regra de Decisao
Quando houver duvida sobre navegacao, siga esta ordem:

1. observe como a feature administrativa mais proxima foi registrada
2. repita o mesmo padrao
3. faca a menor alteracao global possivel
4. so pause se a regra de acesso ou o ponto de registro estiver realmente indefinido

## Resultado Esperado
Uma feature bem registrada na navegacao deve ser:
- facil de encontrar
- coerente com o restante do sistema
- simples de manter
- previsivel para o usuario
- encaixada no layout atual sem reestruturacao global