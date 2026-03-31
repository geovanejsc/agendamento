# Caso de Uso

## Tipo

- [x] criação
- [ ] alteração
- [ ] exclusão

## Módulo dono

`tenants`

## Nome

`definir-papeis-iniciais-de-usuario-no-tenant`

## Solicitação

O sistema deve passar a reconhecer papéis iniciais de usuário dentro do tenant.
Quando o tenant for criado pelo onboarding inicial, o usuário fundador deve nascer como `ADMIN`.
Também deve existir o papel `USER`, para usuários internos com acesso mais restrito.

## Resultado esperado

O sistema passa a ter papéis iniciais por tenant, permitindo diferenciar administradores de usuários comuns.

## Regra de negócio

- O usuário fundador do tenant nasce com papel `ADMIN`.
- O papel `ADMIN` pode visualizar e executar todas as operações da aplicação.
- O papel `USER` pode executar as operações normais do sistema, mas não pode criar novos usuários.
- O papel do usuário deve ser associado ao vínculo dele com o tenant.
- A autorização deve considerar o papel dentro do tenant atual.

## Estado atual

Hoje o sistema já possui `tenant_memberships` e papel inicial `ADMIN`.
Ainda não existe o papel `USER`.
Ainda não existe uma definição formal das permissões mínimas por papel.

## Mudança esperada

O sistema deve ampliar a modelagem e o fluxo de autorização para suportar pelo menos os papéis `ADMIN` e `USER` no contexto do tenant.

## Entradas e saídas

- Entrada:
  contexto autenticado com tenant e operações protegidas do sistema
- Saída:
  autorização coerente de acordo com o papel do usuário no tenant
- Erros esperados:
  acesso negado para operações que exijam `ADMIN`

## Limites da arquitetura

- Módulo(s) afetado(s):
  `tenants`, `shared`, módulos protegidos da aplicação
- Contrato(s) novo(s) ou alterado(s):
  contratos de contexto/autorização por tenant
- Adapter(s)/infra afetado(s):
  Prisma, guards/decorators/autorização
- Endpoint(s)/evento(s) afetado(s):
  endpoints protegidos que passem a exigir `ADMIN`

## Banco e migration

- Persistência afetada:
  enum de papel no vínculo usuário-tenant
- Toca schema Prisma? sim
- Toca migration? sim
- Estratégia de migration:
  `migration incremental`
- Observação de migration:
  adicionar o novo papel sem sobrescrever migrations anteriores. Migrations SQL devem ser salvas em UTF-8 sem BOM.

## Segurança e validação

- Exige autenticação? sim
- Exige autorização específica? sim
- Tem dado sensível? sim

## Critérios de aceite

- [ ] O tenant fundador nasce como `ADMIN`.
- [ ] O sistema reconhece os papéis `ADMIN` e `USER`.
- [ ] Usuário com papel `USER` não consegue criar novos usuários.
- [ ] A autorização por papel fica reutilizável para módulos futuros.

## Fora de escopo

- perfis avançados além de `ADMIN` e `USER`
- matriz completa de permissões finas por tela/ação

## Observações

O lugar natural para o papel continuar sendo `tenant_memberships.role`, e não a tabela `users`.
