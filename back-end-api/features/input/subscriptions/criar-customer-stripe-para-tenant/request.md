# Caso de Uso

## Tipo

- [x] criação
- [ ] alteração
- [ ] exclusão

## Módulo dono

`subscriptions`

## Nome

`criar-customer-stripe-para-tenant`

## Solicitação

Quando um tenant entrar no fluxo de billing pela primeira vez, o sistema deve garantir a criação de um customer correspondente no Stripe.
Esse customer será a identidade de cobrança do tenant no provider externo.

## Resultado esperado

Todo tenant apto a usar billing possui um customer correspondente no Stripe e uma referência local para esse vínculo.

## Regra de negócio

- O tenant deve ter no máximo um customer ativo correspondente no Stripe.
- O customer deve ser criado com os dados principais do tenant.
- A aplicação deve persistir a referência externa do customer.
- Se o tenant já possuir customer vinculado, não deve criar duplicado.
- O backend não deve expor segredos do Stripe.

## Estado atual

Hoje o sistema já possui tenant, plano e assinatura local, mas ainda não possui vínculo com customer do Stripe.

## Mudança esperada

O sistema deve ganhar a capacidade de criar e persistir o customer externo do tenant no Stripe.

## Entradas e saídas

- Entrada:
  `tenantId` e dados do tenant necessários para billing
- Saída:
  customer do Stripe criado ou reutilizado e referência persistida localmente
- Erros esperados:
  tenant não encontrado, falha ao criar customer no Stripe, referência local inconsistente

## Limites da arquitetura

- Módulo(s) afetado(s):
  `subscriptions`
- Contrato(s) novo(s) ou alterado(s):
  port de customer/billing provider
- Adapter(s)/infra afetado(s):
  Stripe
- Endpoint(s)/evento(s) afetado(s):
  nenhum endpoint público obrigatório neste primeiro passo

## Banco e migration

- Persistência afetada:
  vínculo local entre tenant e customer externo
- Toca schema Prisma? sim
- Toca migration? sim
- Estratégia de migration:
  `migration incremental`
- Observação de migration:
  migrations SQL devem ser salvas em UTF-8 sem BOM.

## Segurança e validação

- Exige autenticação? sim, quando disparado por fluxo protegido
- Exige autorização específica? sim, tenant válido
- Tem dado sensível? não diretamente, mas envolve billing externo

## Critérios de aceite

- [ ] O sistema cria customer no Stripe para um tenant sem customer.
- [ ] O sistema não duplica customer para o mesmo tenant.
- [ ] O vínculo externo fica persistido localmente.
- [ ] A integração fica isolada por contrato.

## Fora de escopo

- cadastro de cartão
- assinatura paga
- cobrança recorrente
- webhooks
