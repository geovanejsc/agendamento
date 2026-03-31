# Caso de Uso

## Tipo

- [x] criação
- [ ] alteração
- [ ] exclusão

## Módulo dono

`users`

## Nome

`cadastrar-usuario-interno-do-tenant`

## Solicitação

O administrador do tenant deve conseguir acessar o módulo de usuários e cadastrar novos usuários internos para operar no sistema do seu tenant.
Ao cadastrar um usuário, o administrador deve escolher o papel do novo usuário e também o tipo de acesso inicial que será enviado para esse usuário.

## Resultado esperado

O administrador do tenant consegue criar usuários internos vinculados ao próprio tenant, escolhendo papel e forma de acesso inicial.

## Regra de negócio

- Somente usuário com papel `ADMIN` pode criar novos usuários.
- Todo usuário criado por esse fluxo deve ficar vinculado ao tenant atual do administrador.
- O administrador deve escolher o papel inicial do usuário.
- O administrador deve escolher o tipo de acesso inicial do usuário.
- O sistema não deve permitir criar usuário fora do tenant atual.
- O sistema não deve permitir e-mail duplicado indevido.

## Estado atual

Hoje o sistema consegue criar usuário no onboarding inicial do tenant.
Ainda não existe fluxo interno de criação de usuários pelo administrador do tenant.
Ainda não existe escolha de papel e tipo de acesso nesse processo.

## Mudança esperada

O módulo `users` deve ganhar um fluxo de criação interna de usuários, sempre respeitando o tenant atual e as permissões do administrador.

## Entradas e saídas

- Entrada:
  `name`, `email`, `role`, `accessType`
- Saída:
  usuário criado e vinculado ao tenant atual
- Erros esperados:
  acesso negado para não-admin, e-mail já existente, papel inválido, tipo de acesso inválido, falha ao criar vínculo com tenant

## Limites da arquitetura

- Módulo(s) afetado(s):
  `users`, `auth`, `tenants`
- Contrato(s) novo(s) ou alterado(s):
  contratos de criação de usuário interno, contratos de vínculo com tenant e onboarding de acesso
- Adapter(s)/infra afetado(s):
  Prisma, Supabase Auth
- Endpoint(s)/evento(s) afetado(s):
  novo endpoint de criação de usuário interno no módulo `users`

## Banco e migration

- Persistência afetada:
  vínculo do novo usuário com o tenant e eventual persistência do tipo de acesso, se necessário
- Toca schema Prisma? talvez
- Toca migration? talvez
- Estratégia de migration:
  `migration incremental`
- Observação de migration:
  só criar migration se a modelagem realmente precisar evoluir. Migrations SQL devem ser salvas em UTF-8 sem BOM.

## Segurança e validação

- Exige autenticação? sim
- Exige autorização específica? sim, `ADMIN`
- Tem dado sensível? sim

## Critérios de aceite

- [ ] O administrador consegue criar novo usuário dentro do próprio tenant.
- [ ] O administrador escolhe papel e tipo de acesso do usuário.
- [ ] O novo usuário fica vinculado ao tenant atual.
- [ ] Usuário sem papel `ADMIN` não consegue executar esse fluxo.

## Fora de escopo

- edição avançada de usuários existentes
- remoção de usuário do tenant
- múltiplos tenants para o mesmo usuário no momento do cadastro

## Observações

O papel e o tipo de acesso devem ser tratados como conceitos diferentes: papel define permissão; tipo de acesso define onboarding/autenticação inicial.
