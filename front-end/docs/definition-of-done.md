# definition-of-done.md

Este documento define o criterio minimo para considerar uma tarefa ou feature como pronta dentro deste mini-core.

## Objetivo
- Garantir consistencia no encerramento das implementacoes.
- Evitar entregas incompletas que parecem prontas, mas nao estao.
- Padronizar o que significa "feito" em tarefas de criacao e evolucao de features.
- Tornar a saida do agente mais previsivel e auditavel.

## Principio Geral
Uma tarefa nao esta pronta apenas porque o codigo foi criado.

Ela so pode ser considerada pronta quando:
- o escopo pedido foi implementado
- a feature esta coerente com o mini-core
- a navegacao esperada funciona
- as decisoes inferidas foram explicitadas
- os pontos mockados ou pendentes foram claramente registrados

## Regra Principal
Sempre considere "pronto" como:

- codigo criado ou alterado
- estrutura coerente
- fluxo principal funcionando
- aderencia ao padrao do projeto
- pendencias explicitadas
- nenhuma alteracao global desnecessaria

## Definicao Minima de Pronto para Qualquer Tarefa
Uma tarefa so pode ser considerada pronta quando, dentro do escopo pedido:

- os arquivos necessarios foram criados ou alterados corretamente
- a implementacao segue o padrao estrutural do mini-core
- a UI segue o padrao visual do projeto
- a feature ou ajuste executa o fluxo principal esperado
- nao houve invencao desnecessaria de arquitetura, regra ou integracao
- foi informado o que foi criado, alterado, inferido e deixado pendente

## Definicao de Pronto para Nova Feature
Uma nova feature so pode ser considerada pronta quando:

- foi criada dentro de `src/app/features/<feature-name>/`
- possui estrutura coerente com o tipo da feature
- usa o padrao atual do projeto
- nao cria arquitetura paralela
- esta pronta para evoluir sem retrabalho estrutural desnecessario

### Estrutura minima esperada
Quando fizer sentido para o escopo, a feature deve conter:
- model
- service
- routes
- pages
- components locais
- mocks locais

Nao e obrigatorio criar todos os arquivos possiveis.
E obrigatorio criar o suficiente para atender bem o escopo atual.

## Definicao de Pronto para CRUD
Um CRUD inicial so pode ser considerado pronto quando:

- a listagem principal existe
- o CTA principal de novo cadastro existe, quando pedido
- a navegacao para o formulario funciona, quando pedida
- o formulario existe e esta funcional dentro do escopo
- o fluxo principal da feature pode ser percorrido de ponta a ponta
- estados principais da interface foram considerados

### Estados minimos esperados em CRUDs
Quando fizer sentido:
- vazio
- preenchido
- loading simples
- erro simples

Nao e obrigatorio simular todos os cenarios complexos na primeira versao.
E obrigatorio considerar ao menos os estados mais relevantes para a experiencia da tela.

## Definicao de Pronto para Dashboard
Um dashboard so pode ser considerado pronto quando:

- os blocos principais previstos no brief existem
- a hierarquia visual esta clara
- metricas, cards ou graficos estao organizados de forma coerente
- a tela parece nativa do sistema
- o dashboard nao depende de estrutura improvisada fora do padrao do projeto

Se estiver em modo mock-first:
- os dados mockados devem ser plausiveis
- o dashboard deve funcionar visualmente
- os pontos futuros de integracao devem estar claros

## Definicao de Pronto para Workflow ou Fluxo Operacional
Uma feature orientada a fluxo so pode ser considerada pronta quando:

- o fluxo principal pedido pode ser percorrido
- as telas ou etapas principais existem
- os CTAs levam para os proximos passos corretos
- a navegacao interna esta coerente
- o comportamento essencial foi entregue, mesmo que com mocks

## Definicao de Pronto para Integracao Mock-first
Uma implementacao mock-first so pode ser considerada pronta quando:

- os mocks estao isolados dentro da feature
- os dados mockados sao plausiveis
- a interface funciona com esses mocks
- a page nao esta acoplada a dados hardcoded diretamente sem criterio
- esta claro o ponto futuro de substituicao por API real

## Definicao de Pronto para Integracao Real
Uma integracao real so pode ser considerada pronta quando:

- usa o padrao atual de integracao do projeto
- concentra a integracao no service da feature
- nao inventa contrato sem base
- a page nao esta acoplada aos detalhes de infraestrutura
- sucesso e erro basicos do fluxo foram tratados de forma coerente

## Definicao de Pronto para Navegacao
Quando a feature precisar entrar na navegacao, isso so pode ser considerado pronto quando:

- a rota principal foi registrada corretamente
- as rotas internas da feature existem quando necessario
- o item de menu foi adicionado, quando pedido
- o `routerLink` esta correto
- guards e `data.access` seguem o padrao do projeto
- a feature abre dentro do layout correto
- os CTAs internos navegam corretamente

## Definicao de Pronto para UI
Uma interface so pode ser considerada pronta quando:

- parece pertencer ao mesmo sistema
- respeita PrimeNG + Tailwind + tokens `surface-*`
- funciona em dark mode compativel com `.app-dark`
- apresenta hierarquia visual clara
- tem densidade adequada
- nao cria um subdesign system paralelo dentro da feature

## Definicao de Pronto para Refino Visual
Um refino visual so pode ser considerado pronto quando:

- melhora legibilidade, espacamento, alinhamento ou hierarquia
- nao altera a arquitetura sem necessidade
- nao muda comportamento fora do escopo
- aproxima a tela do padrao do mini-core
- deixa claro o que foi ajustado e o que foi mantido de forma intencional

## O que deve ser explicitado no resultado final
Toda entrega deve explicar com clareza:

- o que foi criado
- o que foi alterado
- o que foi inferido
- o que ficou mockado
- o que ainda depende de backend, regra ou confirmacao futura
- quais limitacoes continuam abertas, se existirem

## O que impede considerar a tarefa pronta
Nao considere a tarefa pronta quando houver qualquer um destes cenarios:

- a feature foi criada fora do padrao estrutural do projeto
- a navegacao principal nao funciona
- a UI ficou desalinhada com o mini-core
- a implementacao depende de regra inventada sem base suficiente
- a integracao foi improvisada sem contrato minimamente confiavel
- o fluxo principal nao pode ser percorrido
- os arquivos foram criados, mas a feature nao esta conectada ao uso real pedido
- o resultado final nao informa pendencias e inferencias

## Checklist de Fechamento
Antes de encerrar uma implementacao, verifique:

- o escopo pedido foi realmente entregue?
- a estrutura esta coerente com o tipo da feature?
- a UI parece nativa do mini-core?
- a navegacao pedida funciona?
- a feature esta em mock-first ou integracao real de forma clara?
- os dados ou contratos nao foram inventados sem base?
- os componentes estao localmente coesos?
- a solucao esta pronta para evoluir sem retrabalho estrutural grande?
- as pendencias foram informadas com clareza?

## Regra de Decisao
Quando houver duvida se algo esta pronto, siga esta ordem:

1. verifique se o fluxo principal pedido funciona
2. verifique se a estrutura segue o mini-core
3. verifique se a UI esta coerente com o sistema
4. verifique se mocks, integracao e navegacao foram tratados corretamente
5. verifique se as pendencias foram explicitadas
6. se algum desses pontos falhar, ainda nao esta pronto

## Resultado Esperado
Uma tarefa considerada pronta neste mini-core deve ser:

- funcional dentro do escopo pedido
- coerente com o repositorio
- clara para quem for manter depois
- segura para evoluir
- transparente quanto ao que esta completo e ao que ainda depende de definicao futura