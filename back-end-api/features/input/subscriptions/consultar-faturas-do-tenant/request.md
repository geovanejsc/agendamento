# Caso de Uso

## Tipo

- [x] criação
- [ ] alteração
- [ ] exclusão

## Módulo dono

`subscriptions`

## Nome

`consultar-faturas-do-tenant`

## Solicitação

O tenant deve conseguir consultar suas faturas/lançamentos de cobrança no sistema, usando dados vindos do Stripe ou espelhados localmente.

## Resultado esperado

O frontend consegue listar faturas do tenant com informações suficientes para exibição básica de histórico financeiro.

## Regra de negócio

- O tenant só pode visualizar suas próprias faturas.
- A aplicação deve buscar ou refletir as faturas com base no vínculo do tenant com o provider.
- O resultado deve trazer status e datas relevantes.
- O frontend não deve precisar chamar Stripe diretamente.

## Estado atual

Hoje o sistema não expõe histórico de faturas do tenant.

## Mudança esperada

O sistema deve permitir a consulta do histórico de faturas do tenant.

## Entradas e saídas

- Entrada:
  tenant autenticado
- Saída:
  lista de faturas/lançamentos do tenant
- Erros esperados:
  tenant sem customer, tenant sem histórico, falha ao consultar provider

## Limites da arquitetura

- Módulo(s) afetado(s):
  `subscriptions`
- Contrato(s) novo(s) ou alterado(s):
  port de invoices/billing history
- Adapter(s)/infra afetado(s):
  Stripe
- Endpoint(s)/evento(s) afetado(s):
  endpoint protegido para consulta de faturas

## Banco e migration

- Persistência afetada:
  pode funcionar sem persistência inicial ou com espelhamento local posterior
- Toca schema Prisma? talvez
- Toca migration? talvez
- Estratégia de migration:
  `migration incremental`
- Observação de migration:
  se houver alteração de banco, migrations SQL devem ser salvas em UTF-8 sem BOM.

## Segurança e validação

- Exige autenticação? sim
- Exige autorização específica? sim, tenant válido
- Tem dado sensível? sim, dados financeiros

## Critérios de aceite

- [ ] O tenant consegue consultar suas faturas.
- [ ] O sistema retorna apenas dados do tenant autenticado.
- [ ] O frontend não precisa integrar Stripe diretamente.
- [ ] O fluxo respeita a arquitetura por contratos.

## Fora de escopo

- exportação PDF
- conciliação contábil
- relatórios financeiros avançados
