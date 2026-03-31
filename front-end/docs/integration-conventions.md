# integration-conventions.md

Este documento define como novas features devem lidar com dados, mocks, integracao com API e responsabilidades de service dentro deste mini-core.

## Objetivo
- Garantir consistencia entre features com ou sem backend pronto.
- Evitar que a UI fique acoplada a contratos improvisados.
- Padronizar o uso de mocks, services e integracao HTTP.
- Permitir evolucao gradual de mock-first para integracao real.

## Principio Geral
A integracao deve crescer em camadas simples e previsiveis.

A regra principal e:
- quando a API nao estiver claramente definida, entregue primeiro com mock
- quando a API estiver definida, integre usando o padrao atual do projeto
- nao invente endpoint, payload ou regra de negocio sem base suficiente

## Ordem de Decisao
Ao implementar uma feature com dados, siga esta ordem:

1. Verifique se a integracao real ja existe e esta definida.
2. Verifique se ha contrato de API, endpoint, payload ou comportamento descrito.
3. Se sim, implemente integracao real seguindo o padrao do projeto.
4. Se nao, implemente em modo mock-first.
5. Deixe claro no resultado final onde a integracao real deve entrar depois.

## Estrategias de Implementacao

### 1. Mock-first
Use mock-first quando:
- o backend ainda nao existe
- o contrato ainda nao esta fechado
- o foco atual e visual, navegacao ou estrutura da feature
- o usuario explicitamente aceitar mocks
- ha contexto suficiente para UI, mas nao para integracao real

### 2. Integracao real
Use integracao real quando:
- houver endpoint definido
- houver contrato minimamente confiavel
- a feature depender da persistencia real para cumprir o objetivo
- ja existir padrao de consumo de API no projeto

## Regra de Ouro
A ausencia de backend definido nao deve bloquear a criacao da feature quando a interface puder ser entregue de forma util com mocks.

## Uso de `ApiClientService`
Quando houver integracao HTTP, use `ApiClientService` como padrao do projeto.

### Regras
- nao espalhe `HttpClient` direto nas features sem necessidade real
- nao crie camada paralela de comunicacao sem pedido explicito
- mantenha a integracao concentrada no service da feature
- mantenha a page focada em composicao, estado local e fluxo visual

## Papel do Service da Feature
O service da feature deve concentrar:
- leitura de dados
- escrita de dados
- integracao com API
- mocks temporarios
- transformacoes leves ligadas ao fluxo da feature

O service deve ser:
- focado na feature
- coeso
- simples de entender
- previsivel para evolucao futura

O service nao deve:
- virar deposito generico de funcoes
- misturar responsabilidades de varias features
- duplicar infraestrutura transversal do `core`
- esconder regras de negocio inventadas sem base

## Relacao entre Page e Service
A page deve:
- compor a interface
- lidar com estado local simples
- chamar o service da feature
- acionar navegacao e feedback visual

O service deve:
- fornecer dados
- integrar com API ou mocks
- centralizar operacoes da feature
- manter a interface desacoplada dos detalhes de integracao

## Convencao para Mocks
Use `mocks/` dentro da propria feature quando a implementacao for mock-first.

Exemplo:

```txt
src/app/features/<feature-name>/
  mocks/
    <feature-name>.mock.ts

```
## Convencao para Mocks

Os mocks devem:
- representar dados plausiveis
- cobrir os estados principais da interface
- ser simples de ler e manter
- permitir que a tela funcione de ponta a ponta no fluxo visual

Os mocks nao devem:
- simular backend complexo demais
- criar regras elaboradas sem necessidade
- virar substituto permanente da integracao real
- carregar logica excessiva

## Tipos de Mock Permitidos

Em geral, os mocks podem atender:
- listagem simples
- detalhe local
- opcoes de select
- submit simulado
- estados vazio, preenchido e loading simples

Quando necessario, um mock pode simular:
- atraso leve
- sucesso
- erro controlado

Mas isso deve ser feito com moderacao.

## Contratos e Payloads

So implemente contratos reais quando houver base suficiente.

Base suficiente pode ser:
- endpoint documentado
- brief com payload claro
- convencao ja estabelecida no backend
- codigo existente no projeto que sirva como referencia confiavel

Sem isso:
- nao invente nomes de campos arbitrarios
- nao invente filtros complexos
- nao invente formatacao de resposta do servidor
- nao acople a UI a um contrato especulativo

## Transformacao de Dados

Transformacoes pequenas e locais podem acontecer no service da feature.

Exemplos:
- formatar resposta para tabela
- normalizar labels de status
- preparar options de select
- adaptar payload de formulario para estrutura esperada

Evite:
- criar camadas de mapeamento sofisticadas sem necessidade
- espalhar transformacoes pequenas entre page, component e template
- esconder demais o fluxo de dados

## Convencao para Listagens

Quando a feature tiver listagem, pense nestes estados:
- loading
- vazio
- preenchido
- erro simples, quando fizer sentido

Se a integracao ainda nao existir:
- entregue a tabela com mock
- deixe o ponto de substituicao claro
- nao simule paginacao real de backend sem necessidade

## Convencao para Formularios

Quando a feature tiver formulario:

### Em mock-first
- permita submit simulado
- mantenha validacoes de interface coerentes
- exiba feedback simples
- redirecione ou atualize a interface conforme o fluxo esperado

### Em integracao real
- envie dados pelo service
- mantenha o payload concentrado no fluxo da feature
- trate feedback de sucesso e erro de forma clara
- nao espalhe regras de submit entre muitos arquivos

## Tratamento de Erros

O tratamento de erro deve ser proporcional ao escopo da feature.

Priorize:
- mensagens claras
- fluxo previsivel
- feedback util ao usuario
- tratamento local quando o erro afetar apenas a feature

Evite:
- expor erro tecnico bruto na interface
- espalhar tratamento em muitos pontos
- duplicar comportamento que ja exista em infraestrutura comum

## Estados Locais e `signals`

Use `signals` para estado local de page e componente quando isso simplificar a interface.

Exemplos:
- loading local
- item selecionado
- dados carregados
- estado do formulario
- alternancia de visualizacao simples

Nao transforme `signals` em camada de armazenamento global sem necessidade.

## Evolucao de Mock para API Real

A feature deve ser facil de migrar de mock para integracao real.

Por isso:
- mantenha dados concentrados no service
- mantenha mocks isolados em `mocks/`
- evite hardcode de dados dentro da page
- deixe nomes e estruturas coerentes com o dominio da feature

A migracao ideal deve exigir:
- trocar a origem dos dados no service
- manter a page quase intacta

## Dependencias Externas

Antes de sugerir biblioteca nova para integracao, exportacao, grafico ou utilitario de dados:
1. inspecione `package.json`
2. prefira o que ja existir no projeto
3. so proponha nova dependencia quando nao houver alternativa adequada

Nao adicione dependencia silenciosamente.

## O que evitar

Evite:
- inventar backend
- misturar mock e API de forma confusa
- deixar a UI dependente de contrato nao validado
- colocar dados hardcoded na page sem necessidade
- espalhar chamadas de API fora do service da feature
- criar camada complexa demais para uma feature simples
- implementar comportamento de persistencia que o escopo nao pediu

## Checklist Antes de Finalizar

Antes de considerar a integracao pronta, verifique:
- a feature esta em modo mock-first ou integracao real?
- essa decisao foi baseada em contexto suficiente?
- o service concentra os dados da feature?
- a page esta desacoplada dos detalhes de API?
- mocks estao isolados em `mocks/`, quando existirem?
- a feature pode evoluir de mock para API real sem reescrita grande?
- o que ficou mockado foi explicitado no resultado final?

## Regra de Decisao

Quando houver duvida sobre integracao, siga esta ordem:
1. observe se o backend ja esta claramente definido
2. procure o padrao real de integracao ja usado no repositorio
3. se nao houver definicao suficiente, entregue com mock
4. deixe a substituicao futura simples
5. nao invente contrato para parecer completo

## Resultado Esperado

Uma feature bem integrada neste mini-core deve ser:
- clara quanto a origem dos dados
- facil de manter
- facil de migrar de mock para API real
- desacoplada da UI
- coerente com o padrao do projeto
