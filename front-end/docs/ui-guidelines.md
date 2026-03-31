# ui-guidelines.md

Este documento define as diretrizes visuais e de composição de interface para novas features dentro deste mini-core.

## Objetivo
- Garantir consistencia visual entre features novas e antigas.
- Evitar que cada tela pareca pertencer a um sistema diferente.
- Guiar a geracao assistida para interfaces administrativas limpas, claras e evolutivas.
- Preservar a identidade visual e estrutural do mini-core atual.

## Principio Geral
Toda nova interface deve parecer nativa do sistema ja existente.

A regra principal e:
- antes de criar uma nova tela, observe como o projeto atual monta cards, tabelas, formularios e cabecalhos
- reutilize a linguagem visual existente
- evite introduzir um “subdesign system paralelo” dentro de uma feature

## Base Visual do Projeto
As novas telas devem respeitar esta base:

- PrimeNG como biblioteca principal de componentes
- Tailwind para composicao e espacamento
- tokens visuais ja existentes, com foco em `surface-*`
- cards arredondados
- compatibilidade com dark mode via `.app-dark`

Nao introduza:
- esquema de cor paralelo
- outro sistema de espacamento desconectado
- outro tema visual por feature
- combinacoes arbitrarias de estilos que fujam do padrao atual

## Estilo de Interface Esperado
As telas deste mini-core devem transmitir:

- clareza
- ordem
- leveza visual
- hierarquia bem definida
- densidade controlada
- foco em produtividade

Evite telas:
- poluidas
- pesadas visualmente
- com muitas bordas concorrentes
- com excesso de blocos chamando atencao ao mesmo tempo
- com decoracao desnecessaria

## Hierarquia Visual
Toda tela deve deixar claro:

1. onde comeca a pagina
2. qual e a acao principal
3. qual e o conteudo principal
4. quais acoes sao secundarias
5. quais informacoes sao auxiliares

Use hierarquia com:
- titulo claro
- subtitulo curto quando necessario
- separacao visual entre cabecalho e conteudo
- espacamento consistente entre secoes
- destaque moderado para a acao principal

Nao dependa apenas de cor para criar hierarquia.

## Estrutura Recomendada de Page
Sempre que fizer sentido, a page deve seguir esta ordem visual:

1. cabecalho da tela
2. descricao curta ou contexto da pagina
3. acoes principais
4. conteudo principal
5. estados auxiliares, como vazio, loading ou erro

Exemplo comum:
- titulo
- subtitulo
- botao principal
- card com tabela ou formulario

## Cabecalho de Pagina
O cabecalho da tela deve ser simples e funcional.

Normalmente deve conter:
- titulo da tela
- subtitulo opcional
- CTA principal quando fizer sentido

Exemplos de uso:
- `Contatos`
- `Gerencie os contatos cadastrados no sistema`
- botao `Novo contato`

O cabecalho nao deve virar um banner pesado.
Evite exagero de badges, icones, metricas e descricoes longas no topo sem necessidade.

## Cards
Cards sao o container preferencial para organizar blocos principais da interface.

Use cards para:
- tabelas
- formularios
- blocos de resumo
- secoes administrativas
- estados vazios

Os cards devem:
- usar borda, sombra e raio coerentes com o padrao atual
- ter espacamento interno consistente
- organizar bem o conteudo
- parecer leves e legiveis

Evite:
- card dentro de card sem necessidade
- excesso de divisores
- blocos muito comprimidos
- blocos com visual chamativo demais para tarefas administrativas comuns

## Espacamento
Espacamento e uma das principais ferramentas para boa interface neste mini-core.

Priorize:
- respiro entre secoes
- alinhamento consistente
- repeticao de ritmos visuais
- separacao clara entre grupos de informacao

Evite:
- elementos colados
- lacunas grandes sem funcao
- mudancas aleatorias de padding e gap
- excesso de densidade em telas administrativas

Antes de adicionar mais bordas, avalie se o problema nao e falta de espacamento.

## Tipografia
A tipografia deve ser funcional e previsivel.

Use para diferenciar:
- titulo de pagina
- subtitulo
- titulo de secao
- rotulo de campo
- texto auxiliar
- conteudo tabular

Priorize:
- poucas variacoes
- contraste suficiente
- leitura rapida
- peso visual equilibrado

Evite:
- muitos tamanhos concorrentes
- excesso de texto pequeno
- subtitulos longos demais
- uso exagerado de uppercase

## Cores
As cores devem seguir o padrao existente do projeto.

Use:
- tokens e superficies existentes
- cores do tema atual
- destaque pontual para a acao principal
- contraste suficiente em light e dark mode

Evite:
- criar paleta propria da feature
- usar cor para decorar sem funcao
- misturar estilos de severidade sem criterio
- excesso de tons vibrantes em telas operacionais

Quando houver status, use convencoes claras e discretas.

## Dark Mode
Toda nova interface deve funcionar em dark mode compativel com `.app-dark`.

Isso significa:
- contraste adequado
- superficie coerente
- textos legiveis
- elementos interativos visiveis
- tabelas e formularios confortaveis em ambos os modos

Nao introduza:
- correcoes especificas demais por componente sem necessidade
- temas paralelos
- hardcode de cor que quebre no dark mode

## Formularios
Formularios devem ser simples, claros e orientados a preenchimento rapido.

### Estrutura esperada
- titulo de pagina ou secao
- agrupamento logico de campos
- labels claros
- validacoes objetivas
- CTA principal
- CTA secundario de cancelamento quando fizer sentido

### Boas praticas
- agrupar campos relacionados
- manter ordem logica
- destacar campos obrigatorios de forma discreta
- usar largura e alinhamento coerentes
- evitar poluicao com ajuda excessiva

### Evite
- formularios longos demais sem agrupamento
- labels ambiguos
- muitos estilos diferentes de campo na mesma tela
- botoes espalhados
- acoes principais pouco claras

## Tabelas e Listagens
Tabelas sao comuns em features administrativas e devem priorizar leitura e acao.

### Estrutura esperada
- cabecalho da tabela claro
- colunas realmente uteis
- largura coerente
- alinhamento consistente
- estados de vazio e loading quando necessario

### Priorize
- poucas colunas na primeira versao
- informacoes essenciais
- leitura rapida por linha
- acoes previsiveis

### Evite
- colunas demais sem necessidade
- informacao redundante
- muitas acoes por linha na primeira versao
- densidade excessiva
- tabelas que exigem muito esforco visual para entender

## Estado Vazio
Toda listagem, dashboard ou bloco dependente de dados deve considerar estado vazio quando fizer sentido.

Um bom estado vazio deve:
- explicar rapidamente o que esta faltando
- manter o mesmo tom visual do sistema
- apontar a proxima acao natural

Exemplo:
- mensagem curta
- orientacao simples
- botao principal para criar o primeiro item

Evite estados vazios dramaticos, confusos ou visualmente desconectados da tela.

## Loading
Loading deve ser discreto e funcional.

Prefira:
- skeletons quando fizer sentido
- indicadores simples
- placeholders coerentes com o layout final

Evite:
- loaders pesados
- animações chamativas demais
- telas piscando ou mudando demais de estrutura durante carregamento

## Erros e Feedback
Feedback visual deve ser claro e proporcional.

Use:
- mensagens curtas
- severidade coerente
- posicionamento previsivel
- orientacao do que fazer quando necessario

Evite:
- textos tecnicos demais para a interface
- excesso de alertas
- feedback chamativo demais para eventos simples
- mensagens soltas sem contexto

## Botoes e Acoes
Cada tela deve deixar clara sua acao principal.

### Regra geral
- uma tela deve ter uma acao principal dominante
- as demais acoes devem ser secundarias ou terciarias

### Priorize
- um CTA principal por fluxo
- nomenclatura objetiva
- consistencia entre telas

### Exemplos
- `Novo contato`
- `Salvar contato`
- `Cancelar`
- `Voltar`

Evite:
- muitos botoes principais competindo
- verbos vagos
- acoes sem contexto
- CTA principal escondido em meio a acoes secundarias

## Dashboards
Dashboards devem ser montados com foco em leitura e sintese.

Priorize:
- cards de resumo claros
- metricas relevantes
- poucos graficos por tela
- blocos bem separados
- ordem visual previsivel

Evite:
- excesso de widgets
- graficos por decoracao
- misturar muitas metricas sem narrativa
- blocos visualmente pesados

## Densidade
A densidade visual deve ser controlada de acordo com o tipo de tela.

### CRUDs e operacao diaria
- densidade moderada
- foco em leitura e acao

### Formularios
- densidade baixa a moderada
- foco em clareza

### Dashboards
- densidade moderada
- foco em sintese

Quando houver duvida, prefira a opcao mais limpa e legivel.

## Composicao Local
A composicao da UI deve acontecer preferencialmente dentro da propria feature.

Isso significa:
- page compoe a estrutura
- components locais organizam blocos maiores
- estilos seguem o padrao geral
- nao criar camada visual compartilhada nova sem necessidade real

## Consistencia com o Projeto
Antes de finalizar qualquer interface nova, verifique:

- esta tela parece pertencer ao mesmo sistema?
- o cabecalho segue o mesmo tom das outras pages?
- cards, gaps e tipografia estao coerentes?
- a tabela ou formulario esta mais clara do que complexa?
- o dark mode continua correto?
- foi evitada qualquer “criatividade visual” que quebre o padrao?

## Regra de Decisao
Quando houver duvida visual, siga esta ordem:

1. observe uma feature parecida ja existente
2. reaproveite a linguagem visual dela
3. simplifique
4. so depois introduza uma pequena evolucao local, se realmente melhorar a tela

## Resultado Esperado
Uma UI bem implementada neste mini-core deve ser:

- consistente com o restante do sistema
- facil de ler
- agradavel sem exagero
- clara para uso operacional
- segura para crescer sem virar um mosaico de estilos diferentes