# Caso de Uso

## Tipo

- [x] criação
- [ ] alteração
- [ ] exclusão

## Módulo dono

`shared`

## Nome

`resolver-contexto-tenant-autenticado`

## Solicitação

Toda request autenticada da API deve conseguir resolver automaticamente o tenant atual do usuário autenticado.
Esse contexto deve ficar disponível para os módulos da aplicação, para que operações futuras de listagem, criação, edição e exclusão consigam respeitar o isolamento multi-tenant.

## Resultado esperado

Após autenticar o usuário, a aplicação passa a conhecer o `tenantId` atual da request e consegue expor esse contexto de forma reutilizável para os módulos de negócio.

## Regra de negócio

- Toda request autenticada deve conseguir identificar o usuário autenticado.
- A aplicação deve resolver o tenant principal do usuário autenticado.
- O `tenantId` resolvido deve ficar disponível durante o ciclo da request.
- Se o usuário não tiver tenant associado, a request deve falhar com erro coerente.
- O contexto autenticado deve ficar pronto para ser consumido pelos módulos de negócio.

## Estado atual

Hoje a aplicação autentica o usuário e consegue identificar `sub` e `email` no contexto autenticado.
O sistema já possui `tenants` e `tenant_memberships`.
Ainda não existe um contexto autenticado completo com `tenantId` resolvido automaticamente na request.

## Mudança esperada

O sistema deve passar a resolver o tenant do usuário autenticado durante as rotas protegidas.
Esse contexto deve ser exposto de forma clara e reutilizável, evitando que cada módulo precise redescobrir o tenant manualmente.

## Entradas e saídas

- Entrada:
  token de acesso válido de usuário autenticado
- Saída:
  contexto autenticado com `userId`, `email` e `tenantId`
- Erros esperados:
  token inválido, usuário sem tenant, tenant não encontrado, associação inválida

## Limites da arquitetura

- Módulo(s) afetado(s):
  `shared`, `auth`, `tenants`
- Contrato(s) novo(s) ou alterado(s):
  contratos para resolver tenant atual, possível ajuste no tipo do usuário autenticado e no contexto de request
- Adapter(s)/infra afetado(s):
  Prisma, guard/autorização da aplicação
- Endpoint(s)/evento(s) afetado(s):
  rotas protegidas em geral

## Banco e migration

- Persistência afetada:
  nenhuma persistência nova obrigatória
- Toca schema Prisma? não
- Toca migration? não
- Estratégia de migration:
  `migration incremental`
- Observação de migration:
  não se aplica neste caso, salvo se surgir necessidade de persistência adicional. Migrations SQL devem ser salvas em UTF-8 sem BOM.

## Segurança e validação

- Exige autenticação? sim
- Exige autorização específica? não neste caso base
- Tem dado sensível? sim

## Critérios de aceite

- [ ] Toda rota protegida consegue resolver o tenant do usuário autenticado.
- [ ] O contexto autenticado passa a expor `tenantId`.
- [ ] Usuário sem tenant associado recebe erro coerente.
- [ ] Os módulos da aplicação conseguem consumir esse contexto sem consultar tenant manualmente em cada controller.

## Fora de escopo

- seleção manual de tenant ativo entre múltiplos tenants
- suporte a múltiplos tenants ativos por usuário na mesma request
- aplicação automática de filtro multi-tenant em todos os módulos de negócio

## Observações

Este caso de uso resolve o contexto do tenant autenticado, mas não substitui a necessidade de cada módulo aplicar corretamente o `tenantId` nas suas operações de persistência.
