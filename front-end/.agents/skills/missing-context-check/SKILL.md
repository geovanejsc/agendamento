# missing-context-check

## Quando usar
- Quando faltar contexto suficiente para gerar codigo com seguranca.
- Quando houver ambiguidade relevante sobre:
  - regra de negocio
  - integracao
  - navegacao
  - permissao e acesso
  - referencia visual
  - campos obrigatorios
  - comportamento esperado
- Quando o brief estiver fraco ou incompleto.
- Quando a tarefa parecer implementavel apenas com adivinhacao excessiva.

## Quando nao usar
- Quando ja houver informacao suficiente para seguir com inferencias razoaveis e seguras.
- Quando o escopo for claramente visual ou estrutural e puder ser entregue em modo mock-first.
- Quando a lacuna nao bloquear a implementacao principal e puder ser explicitada como pendencia futura.
- Quando outra skill ja tiver identificado e resolvido as lacunas relevantes no mesmo fluxo.

## Objetivo
- Impedir implementacoes baseadas em suposicoes perigosas.
- Tornar explicito o que falta para executar com seguranca.
- Diferenciar o que bloqueia de verdade do que pode ser inferido.
- Propor um caminho temporario seguro quando possivel.

## O que esta skill deve verificar
Antes de pausar a implementacao, esta skill deve checar se ja existe no projeto ou no brief contexto suficiente sobre:

- objetivo funcional da feature
- fluxo principal
- entrada ou nao na navegacao
- rotas esperadas
- dados que devem aparecer ou ser coletados
- integracao real ou mock-first
- regra de permissao e acesso
- referencia visual minima, quando a aparencia for importante
- comportamento de submit, retorno ou feedback
- fora de escopo

## Fontes obrigatorias de leitura
Antes de concluir que falta contexto, leia:

1. `AGENTS.md`
2. o `brief.md` da feature, quando existir
3. o `discovery.md`, quando existir
4. os docs relevantes do projeto
5. ao menos uma feature semelhante no codigo real, quando isso puder reduzir a ambiguidade

## Passos
1. Leia `AGENTS.md`.
2. Leia o input principal da tarefa:
   - `brief.md`
   - `discovery.md`
   - prompt do usuario
   - screenshot, quando houver
3. Verifique o que ja esta claro no pedido.
4. Inspecione rapidamente se o projeto atual ja responde parte das duvidas:
   - feature semelhante
   - padrao de navegacao
   - padrao de permissao
   - padrao de integracao
5. Liste apenas as lacunas que realmente afetam a implementacao.
6. Classifique cada lacuna por categoria.
7. Para cada lacuna, diga qual decisao ela bloqueia.
8. Sempre que possivel, proponha um caminho temporario seguro.
9. Pause apenas a parte realmente bloqueada.
10. Nao transforme pequenas incertezas em bloqueio total sem necessidade.

## Categorias de Lacuna
Toda lacuna identificada deve ser classificada em uma destas categorias:

- negocio
- integracao
- navegacao
- permissao/acesso
- referencia visual
- dados/campos
- comportamento
- escopo

## Como avaliar se algo realmente bloqueia
Considere que uma lacuna bloqueia quando sem ela o agente precisaria:

- inventar regra de negocio central
- inventar contrato de API
- inventar fluxo principal da feature
- inventar quem pode acessar a funcionalidade
- inventar campos essenciais do formulario
- inventar estrutura de navegacao sem qualquer referencia confiavel

Considere que uma lacuna nao bloqueia totalmente quando ainda e possivel:

- criar estrutura da feature
- montar UI com mocks
- entregar listagem inicial
- entregar formulario inicial
- seguir o padrao da feature mais proxima
- deixar a decisao pendente explicitamente registrada

## Caminhos Temporarios Seguros
Quando faltarem algumas definicoes, esta skill deve avaliar se ainda e seguro seguir por um destes caminhos:

- criar so a estrutura da feature
- entregar apenas a camada visual
- seguir com mock data local
- implementar apenas listagem inicial
- implementar apenas formulario inicial
- registrar apenas as rotas locais da feature
- adiar integracao real
- adiar regra de acesso especifica, reaproveitando o padrao administrativo mais proximo, se isso for seguro

## Regras de Comportamento
- Seja objetivo.
- Liste apenas o que realmente falta.
- Nao peca “mais contexto” de forma generica.
- Nao transforme incerteza pequena em bloqueio grande.
- Nao use esta skill como desculpa para evitar implementacao.
- Sempre procure primeiro se a resposta ja existe no codigo ou nos docs.
- Sempre diferencie:
  - o que esta confirmado
  - o que esta faltando
  - o que esta bloqueado
  - o que ainda da para fazer com seguranca

## Formato de Resposta Esperado
A saida deve conter quatro blocos claros:

### 1. O que ja foi confirmado
Liste o que o pedido, os docs ou o codigo ja deixam claro.

### 2. O que esta faltando
Liste apenas as lacunas relevantes, com categoria.

### 3. Qual decisao cada lacuna bloqueia
Explique de forma objetiva o impacto de cada falta.

### 4. Qual opcao segura ainda pode ser seguida
Diga como ainda e possivel avancar sem inventar regra critica.

## Exemplo de saida esperada
### O que ja foi confirmado
- A feature deve criar uma tela de listagem e uma tela de formulario.
- A feature deve entrar no menu lateral.
- A implementacao pode comecar com mock data.

### O que esta faltando
- `dados/campos`: nao foram definidos todos os campos do formulario.
- `permissao/acesso`: nao esta claro quais roles podem acessar a feature.
- `integracao`: nao ha endpoint ou contrato de API definido.

### Qual decisao cada lacuna bloqueia
- A falta dos campos bloqueia a implementacao final do formulario.
- A falta da permissao bloqueia o registro definitivo de `data.access`.
- A falta da integracao bloqueia consumo real de backend, mas nao bloqueia mock-first.

### Qual opcao segura ainda pode ser seguida
- E seguro criar a estrutura da feature.
- E seguro implementar listagem e formulario com mock data.
- E seguro deixar a integracao real e a regra final de acesso explicitadas como pendencias.

## O que esta skill nao deve fazer
- Nao deve implementar a feature completa.
- Nao deve responder com perguntas vagas.
- Nao deve listar lacunas irrelevantes.
- Nao deve ignorar referencias ja existentes no codigo.
- Nao deve bloquear uma implementacao que poderia seguir com mock-first de forma segura.

## Resultado Esperado
- Diagnostico claro do que falta de verdade.
- Bloqueios reais separados de incertezas menores.
- Caminho seguro para continuar sem improviso perigoso.