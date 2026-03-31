# discovery-to-brief

## Quando usar
- Quando houver uma conversa, anotacao, reuniao, discovery ou texto solto que ainda nao esteja estruturado como `brief.md`.
- Quando o usuario trouxer contexto de negocio, objetivo funcional e ideias gerais, mas ainda sem formato pronto para implementacao.
- Quando for necessario transformar entendimento de produto em contrato de execucao para o mini-core.
- Quando existir `discovery.md`, mas ainda nao existir `brief.md`.
- Quando o material de entrada estiver util para entendimento, mas ruim para implementacao direta.

## Quando nao usar
- Quando ja existir um `brief.md` claro, suficiente e bem estruturado.
- Quando a tarefa for apenas validar contexto faltante; nesse caso, use `missing-context-check`.
- Quando a entrada ja for um contrato tecnico suficientemente claro para implementacao.
- Quando a solicitacao for so resumir uma conversa sem objetivo de virar implementacao.

## Objetivo
- Transformar contexto de negocio em um `brief.md` claro, estruturado e orientado a implementacao.
- Separar o que e decisao de implementacao do que ainda e descoberta.
- Reduzir ambiguidade antes da geracao de codigo.
- Preparar um input confiavel para as skills de criacao de feature.

## O que esta skill deve produzir
Esta skill deve produzir um `brief.md` com foco em execucao.

O resultado deve deixar claro:
- nome da feature
- objetivo funcional
- tipo da feature
- navegacao esperada
- rotas
- estrutura minima
- estrategia inicial
- fluxo principal
- dados, campos ou blocos principais
- permissao e acesso
- restricoes visuais relevantes
- fora de escopo
- entrega esperada

## Fontes obrigatorias de leitura
Antes de escrever o brief, leia:

1. `AGENTS.md`
2. `docs/brief-schema.md`
3. `discovery.md`, quando existir
4. prompt do usuario ou texto de entrada
5. docs adicionais relevantes do projeto, quando ajudarem a reduzir ambiguidade
6. uma feature semelhante no repositorio, quando isso ajudar a escrever um brief mais aderente ao mini-core

## Passos
1. Leia `AGENTS.md`.
2. Leia `docs/brief-schema.md`.
3. Leia a entrada bruta:
   - `discovery.md`
   - notas
   - prompt do usuario
   - resumo de reuniao
   - ideia textual
4. Identifique:
   - objetivo funcional
   - fluxo principal
   - entidades ou recursos envolvidos
   - telas ou etapas sugeridas
   - entrada ou nao na navegacao
   - necessidade de mock-first ou integracao real
   - restricoes de acesso
   - fora de escopo ja mencionado
5. Separe o que ja esta claro do que ainda e hipotese.
6. Organize o conteudo no formato de `brief.md`.
7. Quando faltar detalhe nao bloqueante, use inferencia segura e explicite essa inferencia no proprio brief, se necessario.
8. Quando faltar detalhe bloqueante, nao invente; sinalize a lacuna de forma objetiva no brief ou encaminhe para `missing-context-check`.
9. Escreva o brief de forma objetiva, orientada a implementacao e coerente com o mini-core.
10. Evite transformar discovery em documento tecnico excessivamente abstrato.

## O que extrair da discovery
Ao transformar discovery em brief, procure identificar:

### Negocio
- qual problema a feature resolve
- para quem ela existe
- qual resultado o usuario precisa alcancar

### Fluxo
- qual e o caminho principal de uso
- o que dispara cada etapa
- qual acao leva para qual proxima tela ou estado

### Estrutura
- se a feature parece um CRUD
- se parece dashboard
- se parece workflow operacional
- se parece page informativa
- se exige multiplas telas

### Dados
- quais campos aparecem
- quais colunas devem existir
- quais filtros, metricas ou estados foram citados
- quais informacoes sao obrigatorias para a primeira versao

### Integracao
- se a API ja existe
- se a feature pode ser mock-first
- se ha contratos ou endpoints citados
- se a integracao ainda esta indefinida

### Navegacao
- se entra no menu lateral
- qual deve ser a rota principal
- se ha rotas internas obvias como `new`, `edit` ou `detail`

### Escopo
- o que realmente deve ser entregue agora
- o que foi citado apenas como evolucao futura
- o que deve ficar fora desta primeira entrega

## Regras de Transformacao
Ao escrever o `brief.md`:

- traduza linguagem de negocio para linguagem implementavel
- preserve a intencao funcional original
- nao invente complexidade que nao foi pedida
- nao leve toda a conversa para o brief; leve apenas o que ajuda a executar
- separe claramente o que esta dentro e fora do escopo
- diga explicitamente se a implementacao deve comecar com mock-first, quando isso for o caminho mais seguro
- prefira clareza e estrutura a texto corrido

## Como lidar com ambiguidades
### Pode inferir com seguranca quando:
- a estrutura da feature e claramente administrativa
- as rotas convencionais sao obvias
- o fluxo principal esta claro mesmo sem todos os detalhes
- o projeto ja possui padrao semelhante forte
- a feature pode comecar com mock-first sem risco

### Nao deve inferir quando:
- seria necessario inventar regra central de negocio
- seria necessario inventar contrato de API
- seria necessario definir permissao critica sem referencia
- seria necessario escolher campos essenciais sem qualquer base
- seria necessario decidir um fluxo principal ainda indefinido

Quando a ambiguidade for bloqueante, encaminhe para `missing-context-check`.

## Formato de Saida Esperado
A saida desta skill deve ser um `brief.md` seguindo `docs/brief-schema.md`.

A estrutura recomendada e:

- nome da feature
- objetivo
- tipo da feature
- entrada na navegacao
- rotas esperadas
- estrutura esperada
- estrategia inicial
- comportamento da tela ou fluxo
- dados, campos e conteudo
- permissao e acesso
- UI e estilo
- fora de escopo
- entrega esperada

## Heuristicas Seguras
- Se a idea parecer um CRUD inicial, estruture como listagem + formulario.
- Se o backend nao estiver claro, prefira mock-first.
- Se o menu lateral for mencionado, inclua isso explicitamente no brief.
- Se a conversa citar muitas ideias futuras, coloque apenas a primeira entrega no escopo e mova o restante para fora de escopo.
- Se houver duvida entre varias leituras, escolha a mais simples que preserve o valor principal da feature.

## Exemplo de Transformacao
### Entrada de discovery
- “Preciso de um menu de contatos. Quando clicar, abre uma lista com os contatos cadastrados. Em cima deve ter um botao de novo contato. Ao clicar, vai para outra tela com formulario.”

### Saida esperada em brief
- Feature: Contatos
- Tipo: CRUD inicial
- Navegacao: item de menu lateral `Contatos`
- Rotas: `/contacts` e `/contacts/new`
- Estrategia inicial: mock-first
- Fluxo principal: listar contatos, abrir formulario, salvar e voltar
- Estrutura: model, service, routes, pages, mocks
- Fora de escopo: edicao, exclusao, integracao real

## O que esta skill nao deve fazer
- Nao deve implementar a feature.
- Nao deve gerar codigo de UI.
- Nao deve inventar contratos tecnicos para parecer mais completo.
- Nao deve copiar a discovery inteira sem organizacao.
- Nao deve substituir `missing-context-check` quando a lacuna for realmente bloqueante.

## Resultado Esperado
- Um `brief.md` claro, estruturado e pronto para execucao.
- Menos improviso nas skills seguintes.
- Melhor ponte entre descoberta de produto e implementacao no mini-core.