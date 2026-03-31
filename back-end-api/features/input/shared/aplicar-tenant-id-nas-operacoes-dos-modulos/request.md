# Caso de Uso

## Tipo

- [x] criação
- [ ] alteração
- [ ] exclusão

## Módulo dono

`shared`

## Nome

`aplicar-tenant-id-nas-operacoes-dos-modulos`

## Solicitação

Depois que a aplicação conseguir resolver automaticamente o tenant do usuário autenticado, os módulos de negócio devem usar esse `tenantId` em todas as operações de listagem, criação, edição e exclusão.
O objetivo é garantir isolamento real de dados entre tenants e evitar que um tenant consiga acessar ou alterar dados de outro.

## Resultado esperado

Os módulos de negócio passam a gravar e filtrar dados com base no `tenantId` atual da request, garantindo isolamento multi-tenant em operações de leitura e escrita.

## Regra de negócio

- Toda entidade de negócio multi-tenant deve estar associada a um `tenantId`.
- Toda listagem deve considerar o `tenantId` atual.
- Toda criação deve gravar o `tenantId` atual.
- Toda edição deve validar o `tenantId` atual.
- Toda exclusão deve validar o `tenantId` atual.
- Um tenant nunca deve visualizar ou alterar dado de outro tenant.

## Estado atual

Hoje o sistema já consegue autenticar usuário e já possui modelagem base de `tenants` e `tenant_memberships`.
Ainda não existe uma aplicação padronizada do `tenantId` dentro dos módulos de negócio.
O contexto autenticado multi-tenant ainda precisa ser resolvido antes desta etapa ser efetiva.

## Mudança esperada

Os módulos de negócio devem passar a receber e aplicar o `tenantId` do contexto autenticado em seus casos de uso e repositories.
Esse comportamento deve ser consistente nas operações principais de leitura e escrita.

## Entradas e saídas

- Entrada:
  contexto autenticado com `tenantId` resolvido e dados do módulo de negócio
- Saída:
  operações multi-tenant isoladas corretamente por `tenantId`
- Erros esperados:
  tentativa de acesso a dado de outro tenant, `tenantId` ausente, entidade não encontrada dentro do tenant atual

## Limites da arquitetura

- Módulo(s) afetado(s):
  `shared` e todos os módulos de negócio multi-tenant futuros
- Contrato(s) novo(s) ou alterado(s):
  contratos dos módulos de negócio que precisarem receber `tenantId`
- Adapter(s)/infra afetado(s):
  Prisma e repositories dos módulos de negócio
- Endpoint(s)/evento(s) afetado(s):
  endpoints protegidos de módulos multi-tenant

## Banco e migration

- Persistência afetada:
  entidades multi-tenant futuras devem incluir `tenantId`
- Toca schema Prisma? sim, nos módulos que receberem suporte multi-tenant
- Toca migration? sim, conforme cada módulo evoluir
- Estratégia de migration:
  `migration incremental`
- Observação de migration:
  cada módulo de negócio deve evoluir sua modelagem com migrations incrementais próprias. Migrations SQL devem ser salvas em UTF-8 sem BOM.

## Segurança e validação

- Exige autenticação? sim
- Exige autorização específica? depende do módulo de negócio
- Tem dado sensível? sim

## Critérios de aceite

- [ ] Entidades multi-tenant passam a ser criadas com `tenantId`.
- [ ] Listagens passam a ser filtradas por `tenantId`.
- [ ] Edição e exclusão validam o `tenantId` antes de alterar dados.
- [ ] Um tenant não consegue acessar dados de outro.
- [ ] O padrão fica reutilizável para módulos futuros como `tasks`, `events` e `visitors`.

## Fora de escopo

- implementação completa de multi-tenant em todos os módulos de uma vez
- seleção manual de tenant ativo
- suporte a múltiplos tenants ativos por usuário no mesmo fluxo

## Observações

Este caso de uso depende do caso `resolver-contexto-tenant-autenticado` estar implementado antes.
A aplicação do `tenantId` deve acontecer de forma explícita nos casos de uso e repositories dos módulos, evitando mágica global difícil de auditar.
