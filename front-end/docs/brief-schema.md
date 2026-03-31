# brief-schema.md

Este documento define o formato esperado para briefs de implementacao dentro do mini-core.

## Objetivo
- Padronizar a forma como uma necessidade de produto vira input de implementacao.
- Reduzir ambiguidade antes da geracao de codigo.
- Facilitar a leitura do contexto pelo agente.
- Melhorar a previsibilidade e a qualidade das features geradas.

## Principio Geral
Um `brief.md` nao e uma conversa bruta nem uma transcricao de reuniao.

Um `brief.md` deve ser:
- claro
- estruturado
- orientado a implementacao
- objetivo o suficiente para destravar execucao
- especifico o suficiente para evitar decisoes arbitrarias

## Diferenca entre Discovery e Brief

### Discovery
`discovery.md` serve para registrar:
- contexto de negocio
- objetivo da feature
- problema a resolver
- ideias levantadas
- duvidas abertas
- hipoteses
- fora de escopo inicial

### Brief
`brief.md` serve para registrar:
- o que deve ser implementado
- como a feature deve se comportar
- o que precisa existir na UI
- como a navegacao deve funcionar
- quais dados precisam aparecer
- o que e mock e o que e real
- o que esta dentro e fora do escopo

Regra pratica:
- `discovery.md` explica o problema
- `brief.md` define o contrato de implementacao

## Onde o Brief Deve Ficar
Cada brief deve ficar dentro da pasta da feature correspondente em `feature-input/`.

Exemplo:

```txt
feature-input/
  email/
    email-templates/
      discovery.md
      brief.md
      acceptance.md

```

## Estrutura Esperada do Brief

Todo `brief.md` deve seguir uma estrutura previsivel.

A ordem recomendada e:

1. nome da feature
2. objetivo
3. tipo da feature
4. entrada na navegacao
5. rotas esperadas
6. estrutura esperada
7. estrategia inicial
8. comportamento da tela ou fluxo
9. dados e campos
10. permissao e acesso
11. UI e estilo
12. fora de escopo
13. entrega esperada

Nem todo brief precisa ter exatamente a mesma profundidade, mas deve seguir a mesma logica.

## Campos Recomendados

### 1. Nome da Feature

Deve deixar claro o nome funcional da feature.

Exemplo:
- `Contatos`
- `Templates de Email`
- `Agendamentos`
- `Historico de Conversas`

### 2. Objetivo

Explique o que a feature deve permitir fazer.

Boas perguntas para responder:
- qual problema ela resolve?
- o que o usuario consegue fazer ao final?
- qual e a entrega funcional minima?

Exemplo:
- criar uma feature administrativa de contatos com listagem e cadastro
- permitir o cadastro e gerenciamento inicial de templates de email
- exibir historico agrupado e exportar em PDF

### 3. Tipo da Feature

Classifique o tipo de implementacao.

Exemplos:
- `CRUD inicial`
- `dashboard`
- `workflow operacional`
- `page informativa`
- `fluxo administrativo`
- `fluxo com exportacao`
- `fluxo com agenda/calendario`

Isso ajuda o agente a escolher a skill correta.

### 4. Entrada na Navegacao

Explique se a feature deve ou nao entrar na navegacao do sistema.

Inclua quando aplicavel:
- label de menu
- rota principal
- grupo de menu, se relevante
- se deve aparecer no sidebar ou nao

Exemplo:
- adicionar item de menu lateral `Contatos`
- rota principal `/contacts`

### 5. Rotas Esperadas

Liste as rotas principais da feature.

Exemplos:
- `/contacts`
- `/contacts/new`
- `/email/templates`
- `/appointments`
- `/appointments/new`

Nao liste rotas futuras sem necessidade, a menos que isso ajude a orientar a estrutura.

### 6. Estrutura Esperada

Descreva a estrutura minima desejada da feature.

Pode incluir:
- model
- service
- routes
- pages
- components
- mocks

Exemplo:
- `contacts.model.ts`
- `contacts.service.ts`
- `contacts.routes.ts`
- `pages/contacts-list.page.ts`
- `pages/contacts-form.page.ts`
- `mocks/contacts.mock.ts`

### 7. Estrategia Inicial

Defina como a implementacao deve comecar.

Exemplos:
- implementar primeiro com mock data local
- integrar direto com API existente
- entregar primeiro apenas a camada visual
- preparar estrutura e navegacao antes da integracao

Isso reduz improviso e evita que o agente invente backend.

### 8. Comportamento da Tela ou Fluxo

Explique o que deve acontecer na pratica.

Exemplos:
- ao clicar no menu, abrir a tela de listagem
- ao clicar em `Novo contato`, abrir o formulario
- ao salvar, voltar para a listagem
- ao clicar em exportar, gerar PDF do historico selecionado

Esse bloco deve descrever o fluxo principal de ponta a ponta.

### 9. Dados, Campos e Conteudo

Explique quais dados a feature precisa exibir ou coletar.

#### Para listagens

Informe:
- colunas principais
- acoes por linha, se existirem
- estado vazio esperado
- filtros, se existirem

#### Para formularios

Informe:
- campos
- obrigatoriedade
- opcoes de select
- validacoes
- comportamento de submit e cancelamento

#### Para dashboards

Informe:
- cards
- metricas
- graficos
- filtros de periodo
- agrupamentos

#### Para workflows

Informe:
- etapas
- decisoes
- estados
- acoes principais

### 10. Permissao e Acesso

Explique quem deve acessar a feature, quando isso for relevante.

Exemplos:
- seguir o padrao de acesso das features administrativas
- somente `OWNER` e `ADMIN`
- usar o mesmo `data.access` da feature `users`

Se nao estiver claro, diga explicitamente:
- seguir o padrao da feature administrativa mais proxima

### 11. UI e Estilo

Explique restricoes ou expectativas visuais alem do padrao do projeto.

Exemplos:
- manter visual administrativo limpo
- usar cards arredondados
- compatibilidade com dark mode
- respeitar PrimeNG + Tailwind + `surface-*`

Esse bloco nao serve para reinventar o visual do sistema.  
Serve para reforcar o tom da feature.

### 12. Fora de Escopo

Liste o que nao deve ser feito agora.

Isso e muito importante para evitar que o agente cresca a feature por conta propria.

Exemplos:
- sem integracao real com API nesta versao
- sem edicao e exclusao agora
- sem filtros avancados
- sem paginacao real de backend
- sem exportacao nesta primeira entrega

### 13. Entrega Esperada

Defina o que precisa existir ao final.

Exemplos:
- feature criada
- rotas configuradas
- menu lateral registrado
- listagem funcional com mocks
- formulario funcional com mocks
- navegacao entre telas funcionando
- pontos futuros de integracao claramente indicados

## Regras para um Bom Brief

Um bom brief deve:
- ser claro
- evitar ambiguidades desnecessarias
- ser orientado ao comportamento esperado
- separar o que e obrigatorio do que e opcional
- dizer o que esta fora de escopo
- deixar claro se a feature e mock-first ou integrada
- dizer se deve entrar na navegacao

## O que Evitar em um Brief

Evite:
- texto solto sem estrutura
- mistura de discovery com contrato de implementacao
- pedidos genericos como “faz uma tela bonita”
- falta de definicao de fluxo principal
- falta de indicacao sobre mock ou API
- falta de delimitacao de escopo
- listar tudo o que a feature poderia ser no futuro sem dizer o que deve ser feito agora

## Quando o Brief Esta Fraco

Um brief esta fraco quando:
- nao deixa claro o objetivo funcional
- nao deixa claro o fluxo principal
- nao informa se a feature entra na navegacao
- nao informa se usa mock ou integracao
- nao informa dados, campos ou blocos minimos
- nao deixa claro o que esta fora de escopo

Nesses casos, o agente deve usar `missing-context-check` ou propor uma implementacao segura e reduzida, quando isso for possivel.

## Quando o Brief Esta Bom o Suficiente

Um brief esta bom o suficiente quando:
- o objetivo funcional esta claro
- o fluxo principal esta claro
- ha estrutura minima para montar a feature
- ha indicacao de mock-first ou integracao real
- a navegacao esperada esta clara
- a tela ou fluxo pode ser implementado sem inventar regra critica

## Template Base de Brief

Use este modelo como ponto de partida:

# Brief da Feature: <nome-da-feature>

## Objetivo
<descreva o objetivo funcional da feature>

## Tipo da Feature
- <ex.: CRUD inicial, dashboard, workflow operacional>

## Entrada na Navegacao
- <descreva se entra no menu e qual a rota principal>

## Rotas Esperadas
- <rota 1>
- <rota 2>

## Estrutura Esperada
- <arquivo ou organizacao desejada>

## Estrategia Inicial
- <mock-first, integracao real, apenas visual, etc.>

## Comportamento da Tela ou Fluxo
- <descreva o fluxo principal da feature>

## Dados, Campos e Conteudo
- <colunas, campos, metricas, etapas, etc.>

## Permissao e Acesso
- <regra de acesso ou padrao a seguir>

## UI e Estilo
- <restricoes ou expectativas visuais>

## Fora de Escopo
- <liste o que nao deve ser implementado agora>

## Entrega Esperada
- <liste o que precisa existir no resultado final>
