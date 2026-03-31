# Caso de Uso

## Tipo

- [x] criação
- [ ] alteração
- [ ] exclusão

## Módulo dono

`subscriptions`

## Nome

`criar-assinatura-paga-do-tenant`

## Solicitação

Depois de ter um customer Stripe e um método de pagamento válido, o tenant deve conseguir contratar um plano pago.
O sistema deve criar a assinatura no provider externo e refletir esse estado localmente.

## Resultado esperado

O tenant passa a ter uma assinatura paga ativa ou pendente de confirmação, vinculada ao plano escolhido, com reflexo local no sistema.

## Regra de negócio

- O tenant deve escolher um plano elegível.
- O tenant deve possuir customer Stripe válido.
- O tenant deve possuir método de pagamento configurado, quando exigido.
- A assinatura criada no Stripe deve ser refletida localmente.
- O trial e a assinatura paga devem coexistir com histórico coerente.
- O estado local não deve depender só do front; eventos do provider devem consolidar o ciclo depois.

## Estado atual

Hoje o sistema possui trial local e estrutura de planos/assinaturas, mas ainda não cria assinatura paga em provider externo.

## Mudança esperada

O sistema deve passar a criar assinatura paga para o tenant e persistir o vínculo com o plano contratado.

## Entradas e saídas

- Entrada:
  tenant autenticado e plano escolhido
- Saída:
  assinatura paga criada ou iniciada e refletida localmente
- Erros esperados:
  plano inválido, tenant sem customer, tenant sem método de pagamento, falha no Stripe

## Limites da arquitetura

- Módulo(s) afetado(s):
  `subscriptions`
- Contrato(s) novo(s) ou alterado(s):
  port de subscription billing
- Adapter(s)/infra afetado(s):
  Stripe
- Endpoint(s)/evento(s) afetado(s):
  endpoint protegido para contratação de plano

## Banco e migration

- Persistência afetada:
  evolução de `tenant_subscriptions` com referência externa da assinatura paga
- Toca schema Prisma? sim
- Toca migration? sim
- Estratégia de migration:
  `migration incremental`
- Observação de migration:
  migrations SQL devem ser salvas em UTF-8 sem BOM.

## Segurança e validação

- Exige autenticação? sim
- Exige autorização específica? sim, tenant/admin apto a contratar
- Tem dado sensível? sim, envolve billing e estado financeiro

## Critérios de aceite

- [ ] O tenant consegue contratar um plano pago.
- [ ] A assinatura é criada no Stripe.
- [ ] O estado local fica coerente com a assinatura criada.
- [ ] O fluxo não expõe segredos do provider.

## Fora de escopo

- cancelamento avançado
- upgrade/downgrade sofisticado
- cupons/descontos
- reconciliação contábil
