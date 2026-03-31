# Caso de Uso

## Tipo

- [ ] criação
- [x] alteração
- [ ] exclusão

## Módulo dono

`tenants`

## Nome

`completar-cadastro-inicial-tenant-admin`

## Solicitação

Após o cadastro inicial do tenant, o administrador inicial deve conseguir visualizar e completar os dados cadastrais do tenant com informações de endereço.
Além disso, deve conseguir atualizar os dados editáveis do tenant, mantendo protegidos os campos que não podem ser alterados nesse fluxo.

## Resultado esperado

O administrador do tenant consegue visualizar os dados atuais do tenant e complementar o cadastro com endereço.
Também consegue atualizar `name`, `phone` e os campos de endereço, sem poder alterar `email` e `document` definidos no cadastro inicial.

## Regra de negócio

- Somente o administrador do tenant pode visualizar e editar esses dados.
- O tenant deve conseguir visualizar seus dados cadastrais em um único retorno.
- O tenant pode atualizar `name` e `phone`.
- O tenant pode cadastrar e atualizar os dados de endereço.
- O tenant não pode alterar `document`.
- O tenant não pode alterar `email` neste caso de uso.

## Estado atual

Hoje o sistema já possui o cadastro inicial do tenant.
O tenant já nasce com `name`, `document`, `documentType` e `phone`.
Ainda não existe persistência para os dados complementares de endereço.
Ainda não existe um fluxo específico para visualização e edição completa desses dados no módulo `tenants`.

## Mudança esperada

O sistema deve ganhar no módulo `tenants` um fluxo para:
- visualizar os dados atuais do tenant
- complementar os dados de endereço
- atualizar os campos editáveis do tenant

Esse fluxo deve manter bloqueada a alteração de `email` e `document`.

## Entradas e saídas

- Entrada:
  dados de atualização de `name`, `phone`, `address`, `city`, `state`, `zipcode` e `country`
- Saída:
  dados consolidados do tenant com `name`, `phone`, `email`, `document`, `documentType`, `address`, `city`, `state`, `zipcode` e `country`
- Erros esperados:
  tenant não encontrado, usuário sem permissão, tentativa de alterar `email`, tentativa de alterar `document`, dados inválidos de endereço

## Limites da arquitetura

- Módulo(s) afetado(s):
  `tenants`
- Contrato(s) novo(s) ou alterado(s):
  contratos de leitura e atualização do módulo `tenants`
- Adapter(s)/infra afetado(s):
  Prisma
- Endpoint(s)/evento(s) afetado(s):
  `GET /tenants/me`, `PATCH /tenants/me`

## Banco e migration

- Persistência afetada:
  tenant passa a ter dados complementares de endereço
- Toca schema Prisma? sim
- Toca migration? sim
- Estratégia de migration:
  `migration incremental`
- Observação de migration:
  como o projeto já possui migrations anteriores, a evolução desse caso deve entrar em uma nova migration incremental. A decisão de modelagem do endereço deve ser feita na implementação, sem sobrescrever migrations já existentes.

## Segurança e validação

- Exige autenticação? sim
- Exige autorização específica? sim, administrador do tenant
- Tem dado sensível? sim

## Critérios de aceite

- [ ] É possível visualizar os dados atuais do tenant em um único retorno.
- [ ] É possível complementar e atualizar `name`, `phone` e endereço.
- [ ] Não é possível alterar `email` nesse caso de uso.
- [ ] Não é possível alterar `document` nesse caso de uso.
- [ ] Apenas o administrador do tenant pode executar essa operação.

## Fora de escopo

- alteração de e-mail
- alteração de CPF/CNPJ
- múltiplos endereços por tenant
- gestão avançada de perfis e permissões

## Observações

Neste caso de uso, `email` deve ser tratado como referência do usuário administrador inicial e não como campo livremente editável do tenant.
