# Caso de Uso

## Tipo

- [x] criação
- [ ] alteração
- [ ] exclusão

## Módulo dono

`subscriptions`

## Nome

`iniciar-cadastro-de-cartao`

## Solicitação

O tenant deve conseguir iniciar o cadastro de cartão de crédito para uso futuro em cobranças de assinatura.
O backend deve preparar o fluxo seguro no Stripe e o frontend será responsável por coletar os dados do cartão com os componentes do provider.

## Resultado esperado

O frontend recebe os dados necessários para concluir o cadastro de cartão no Stripe sem que a aplicação manipule diretamente dados sensíveis do cartão.

## Regra de negócio

- O cartão não deve ser salvo diretamente na API da aplicação.
- O backend deve criar o fluxo apropriado no Stripe para salvar método de pagamento.
- O tenant precisa estar associado a um customer do Stripe.
- O frontend conclui o fluxo usando o SDK/Elements do Stripe.
- A aplicação deve persistir somente referências externas necessárias, não os dados sensíveis do cartão.

## Estado atual

Hoje o sistema ainda não possui fluxo de cadastro de cartão nem integração com customer do Stripe.

## Mudança esperada

O sistema deve conseguir iniciar um fluxo seguro de cadastro de cartão para o tenant.

## Entradas e saídas

- Entrada:
  tenant autenticado apto a cadastrar método de pagamento
- Saída:
  dados para o frontend concluir o cadastro do cartão no Stripe
- Erros esperados:
  tenant sem customer Stripe, falha no provider, tenant sem acesso a billing

## Limites da arquitetura

- Módulo(s) afetado(s):
  `subscriptions`
- Contrato(s) novo(s) ou alterado(s):
  port de setup/payment method
- Adapter(s)/infra afetado(s):
  Stripe
- Endpoint(s)/evento(s) afetado(s):
  endpoint protegido para iniciar cadastro de cartão

## Banco e migration

- Persistência afetada:
  possivelmente referência de método de pagamento padrão no futuro
- Toca schema Prisma? talvez
- Toca migration? talvez
- Estratégia de migration:
  `migration incremental`
- Observação de migration:
  se houver alteração em banco, migrations SQL devem ser salvas em UTF-8 sem BOM.

## Segurança e validação

- Exige autenticação? sim
- Exige autorização específica? sim, tenant apto a billing
- Tem dado sensível? sim, mas deve permanecer no Stripe/SDK do provider

## Critérios de aceite

- [ ] O backend inicia com sucesso o fluxo de cadastro de cartão.
- [ ] O frontend recebe o necessário para concluir no Stripe.
- [ ] A aplicação não salva dados sensíveis do cartão diretamente.
- [ ] O fluxo depende de customer Stripe válido.

## Fora de escopo

- cobrança imediata
- assinatura paga
- faturamento recorrente
- conciliação financeira
