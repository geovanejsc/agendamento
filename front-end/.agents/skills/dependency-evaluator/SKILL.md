# dependency-evaluator

## Quando usar
- Quando a implementacao de uma feature depender de biblioteca adicional ou recurso externo ao que ja existe no projeto.
- Quando o `brief.md` ou a tarefa exigir algo como:
  - graficos
  - exportacao PDF
  - calendario
  - mascaras
  - drag and drop
  - upload especializado
  - visualizacao complexa
  - utilitarios de formatacao ou transformacao
- Quando houver duvida se o projeto ja possui dependencias suficientes para implementar a feature.
- Quando for preciso decidir entre reutilizar o que ja existe ou propor uma nova dependencia.

## Quando nao usar
- Quando a implementacao puder ser feita claramente com o que ja existe no projeto.
- Quando a tarefa nao depender de biblioteca nova nem de avaliacao tecnica de dependencias.
- Quando o uso da biblioteca ja estiver consolidado no repositorio e a escolha nao estiver em discussao.
- Quando a solicitacao for apenas implementar uma feature simples com stack ja presente no projeto.

## Objetivo
- Avaliar de forma conservadora se uma nova dependencia e realmente necessaria.
- Priorizar o reaproveitamento do que ja existe no projeto.
- Evitar adicao silenciosa de bibliotecas.
- Reduzir proliferacao de dependencias redundantes, sobrepostas ou desnecessarias.

## O que esta skill deve fazer
Esta skill deve:
- inspecionar `package.json`
- identificar se ja existe biblioteca suficiente para resolver a necessidade
- comparar a necessidade da feature com a stack atual
- decidir se:
  - o projeto ja consegue implementar com o que tem
  - precisa de solucao alternativa sem nova dependencia
  - precisa realmente de nova dependencia
- justificar a decisao de forma objetiva
- registrar riscos, trade-offs e impacto da escolha

## Fontes obrigatorias de leitura
Antes de decidir, leia:
1. `AGENTS.md`
2. `docs/integration-conventions.md`
3. `docs/ui-guidelines.md`, quando a dependencia impactar UI
4. `feature-input/.../brief.md`, quando existir
5. `package.json`
6. codigo real do projeto, especialmente features semelhantes que ja usem bibliotecas relacionadas

## Passos
1. Leia `AGENTS.md` e os docs relevantes.
2. Leia o `brief.md` da feature, quando existir.
3. Identifique exatamente a capacidade necessaria.
4. Inspecione `package.json`.
5. Procure no codigo do projeto se essa capacidade ja esta sendo atendida por alguma biblioteca existente.
6. Classifique a necessidade em uma destas opcoes:
   - ja atendida pelo projeto
   - parcialmente atendida pelo projeto
   - nao atendida pelo projeto
7. Se ja estiver atendida, recomende reutilizar o que existe.
8. Se estiver parcialmente atendida, avalie se a adaptacao local e suficiente.
9. Se nao estiver atendida, avalie se:
   - vale implementar sem nova dependencia
   - vale propor nova dependencia
10. Justifique a decisao.
11. Quando uma nova dependencia for realmente necessaria, explique:
   - por que as existentes nao bastam
   - qual categoria de dependencia e necessaria
   - qual impacto isso traz
12. Nao adicione dependencia silenciosamente.

## O que identificar primeiro
Antes de falar em nova biblioteca, identifique:
- qual problema real precisa ser resolvido
- se isso e requisito central ou apenas conveniencia
- se a primeira versao da feature pode ser entregue sem essa dependencia
- se existe alternativa simples com a stack atual
- se o projeto ja adotou uma biblioteca semelhante em outra parte do codigo

## Classificacao da Necessidade
Classifique a situacao em uma destas categorias:

### 1. Ja atendida
Use esta classificacao quando o projeto ja possuir:
- biblioteca adequada instalada
- padrao real de uso no codigo
- recurso suficiente para a necessidade da feature

### 2. Parcialmente atendida
Use quando:
- o projeto possui algo proximo
- ha adaptacao razoavel possivel
- a feature pode ser entregue sem nova dependencia na primeira versao
- uma solucao local simples resolve o essencial

### 3. Nao atendida
Use quando:
- nao existe biblioteca adequada
- a stack atual nao cobre a necessidade
- a funcionalidade realmente depende de recurso especializado
- nao ha alternativa simples sem comprometer a entrega principal

## Regra Principal
Sempre siga esta ordem:
1. reutilizar o que ja existe
2. adaptar o que ja existe
3. simplificar a feature para a primeira versao
4. so entao propor nova dependencia

## Exemplos de Avaliacao
### Graficos
Antes de sugerir biblioteca nova:
- veja se o projeto ja usa alguma biblioteca de grafico
- veja se a biblioteca existente cobre cards, linhas, barras ou pizza
- veja se o dashboard pode nascer primeiro sem grafico complexo

### PDF
Antes de sugerir biblioteca nova:
- veja se ja existe recurso de exportacao
- veja se a primeira versao pode entregar apenas a estrutura da tela
- veja se a exportacao e mesmo obrigatoria agora

### Calendario
Antes de sugerir biblioteca nova:
- veja se o projeto ja usa algum componente de data ou agenda
- veja se a necessidade e calendario visual completo ou apenas selecao de data
- veja se um fluxo inicial pode ser resolvido com UI mais simples

### Mascaras e inputs especiais
Antes de sugerir biblioteca nova:
- veja se os componentes atuais resolvem o caso
- veja se a validacao pode ser feita sem adicionar lib
- veja se a mascara e realmente indispensavel na primeira versao

## Critrios de Avaliacao
Ao decidir sobre nova dependencia, considere:

### Valor funcional
- resolve uma necessidade real da feature?
- e central para o escopo?
- melhora significativamente a entrega?

### Sobreposicao
- ja existe biblioteca semelhante no projeto?
- a nova dependencia duplicaria capacidade?
- ela cria concorrencia desnecessaria com a stack atual?

### Complexidade
- a nova dependencia complica build, manutencao ou padrao visual?
- exige camada extra de adaptacao?
- aumenta a superficie de inconsistencias?

### Evolucao
- facilita evolucao futura?
- ou cria uma excecao arquitetural dificil de manter?

## Como responder quando nao precisa de nova dependencia
Quando concluir que nao precisa, deixe claro:
- qual biblioteca ou stack atual deve ser reutilizada
- por que ela e suficiente
- se ha alguma limitacao aceitavel na primeira versao

Exemplo:
- o projeto ja possui biblioteca de grafico suficiente para cards, linha e barra
- para a primeira versao do dashboard, nao ha necessidade de adicionar nova lib

## Como responder quando uma nova dependencia pode ser evitada
Quando concluir que a dependencia seria util, mas nao indispensavel:
- proponha entregar a primeira versao sem ela
- registre a dependencia como evolucao futura
- mantenha o fluxo principal implementavel

Exemplo:
- a exportacao PDF pode ficar fora da primeira entrega
- o historico pode ser implementado agora e a exportacao entrar depois

## Como responder quando nova dependencia e realmente necessaria
Quando concluir que ela e realmente necessaria, explique:
- que capacidade esta faltando no projeto
- por que as dependencias atuais nao resolvem bem
- por que a feature perde valor sem esse recurso
- que tipo de biblioteca deve ser adicionada

Nao adicione a dependencia automaticamente sem sinalizar isso.

## Formato de Resposta Esperado
A saida deve deixar claro:

### 1. Necessidade avaliada
- qual recurso a feature precisa

### 2. O que o projeto ja tem
- bibliotecas e padroes relacionados encontrados

### 3. Classificacao
- ja atendida
- parcialmente atendida
- nao atendida

### 4. Decisao recomendada
- reutilizar
- adaptar
- simplificar
- propor nova dependencia

### 5. Justificativa
- por que essa e a melhor decisao para o mini-core

## Heuristicas Seguras
- Prefira menos dependencias.
- Prefira consistencia do projeto a sofisticaçao isolada de uma feature.
- Prefira entregar uma primeira versao util sem dependencia nova quando isso for viavel.
- Prefira copiar o padrao ja existente no repositorio.
- Se a dependencia trouxer valor apenas cosmetico, evite.

## O que esta skill nao deve fazer
- Nao deve adicionar dependencia silenciosamente.
- Nao deve sugerir biblioteca nova sem ler `package.json`.
- Nao deve ignorar recurso ja existente no projeto.
- Nao deve justificar nova dependencia apenas por preferencia pessoal.
- Nao deve forcar sofisticacao desnecessaria na primeira versao da feature.

## Exemplo de Fluxo Esperado

### Entrada
Brief descrevendo:
- dashboard da padaria
- cards
- grafico de vendas por dia
- lista de produtos mais vendidos

### Avaliacao esperada
- inspecionar `package.json`
- verificar se ja existe biblioteca de grafico
- verificar se ha exemplo de uso no codigo
- concluir se:
  - a biblioteca atual e suficiente
  - o dashboard pode usar tabela na primeira versao
  - ou se nova dependencia e realmente necessaria

### Saida esperada
- classificacao objetiva da necessidade
- recomendacao conservadora
- justificativa aderente ao mini-core

## Resultado Esperado
- Menos dependencias redundantes.
- Mais reaproveitamento da stack atual.
- Decisoes tecnicas mais coerentes com o mini-core.
- Menor risco de criar excecoes arquiteturais por feature.