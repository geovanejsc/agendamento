# Caso de Uso

## Tipo

- [x] criação
- [ ] alteração
- [ ] exclusão

## Módulo dono

`subscriptions`

## Nome

`receber-webhooks-do-stripe`

## Solicitação

O sistema deve receber webhooks do Stripe para manter o estado local de billing sincronizado com o provider.
Isso inclui eventos relevantes de assinatura, invoice, pagamento e atualização de método de pagamento quando necessário.

## Resultado esperado

Mudanças relevantes no Stripe são refletidas no sistema local com segurança, idempotência e consistência mínima.

## Regra de negócio

- O endpoint de webhook deve validar a assinatura enviada pelo Stripe.
- O processamento deve ser idempotente.
- Eventos relevantes devem atualizar o estado local de assinatura/faturamento.
- A aplicação não deve confiar em eventos sem validação de assinatura.
- O webhook deve ser uma rota pública, mas protegida por assinatura do provider.

## Estado atual

Hoje o sistema ainda não possui integração de webhook para consolidar billing com provider externo.

## Mudança esperada

O sistema deve receber e processar webhooks do Stripe para sincronizar o billing local.

## Entradas e saídas

- Entrada:
  evento assinado enviado pelo Stripe
- Saída:
  processamento local do evento e resposta adequada ao provider
- Erros esperados:
  assinatura inválida, evento desconhecido, payload inválido, duplicidade de evento

## Limites da arquitetura

- Módulo(s) afetado(s):
  `subscriptions`
- Contrato(s) novo(s) ou alterado(s):
  port de webhook billing
- Adapter(s)/infra afetado(s):
  Stripe
- Endpoint(s)/evento(s) afetado(s):
  endpoint público de webhook

## Banco e migration

- Persistência afetada:
  possível tabela de eventos processados/auditoria e atualização de assinaturas
- Toca schema Prisma? provavelmente sim
- Toca migration? provavelmente sim
- Estratégia de migration:
  `migration incremental`
- Observação de migration:
  migrations SQL devem ser salvas em UTF-8 sem BOM.

## Segurança e validação

- Exige autenticação? não
- Exige autorização específica? não
- Tem dado sensível? sim, eventos financeiros e de billing

## Critérios de aceite

- [ ] O endpoint recebe webhooks do Stripe.
- [ ] A assinatura do evento é validada.
- [ ] Eventos duplicados não quebram o sistema.
- [ ] O estado local é sincronizado quando necessário.

## Fora de escopo

- dashboard administrativo de eventos
- replay manual de eventos
- observabilidade avançada de billing
