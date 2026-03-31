# Caso de Uso

## Tipo

- [x] criação
- [ ] alteração
- [ ] exclusão

## Módulo dono

`subscriptions`

## Nome

`associar-tenant-a-plano-com-trial-inicial`

## Solicitação

Como a aplicação será um SaaS, cada tenant precisa ficar associado a um plano de acesso.
No cadastro inicial, o tenant deve começar com um período de trial grátis de 7 dias, configurável por ambiente.
Depois do período de trial, se o tenant não tiver uma assinatura válida ou estiver em débito, o acesso deve ser bloqueado.

## Resultado esperado

Todo tenant criado passa a ter uma assinatura inicial de trial.
O sistema passa a ter estrutura de planos e assinaturas no banco.
Rotas privadas ficam bloqueadas quando o tenant não tem acesso válido.

## Regra de negócio

- Planos ficam em tabela própria.
- Assinaturas do tenant ficam em tabela própria.
- O cadastro inicial do tenant deve criar uma assinatura de trial automaticamente.
- A duração do trial deve ser configurável por ambiente.
- Um tenant com assinatura `TRIALING` dentro da validade pode acessar o sistema.
- Um tenant com assinatura `ACTIVE` dentro da validade pode acessar o sistema.
- Um tenant sem assinatura válida, com trial expirado ou em débito deve ficar bloqueado.
- Os dados de planos poderão ser inseridos manualmente no banco; não é necessário criar API de cadastro de planos agora.

## Estado atual

Hoje o tenant existe sem qualquer relação com plano ou assinatura.
Ainda não existe bloqueio de acesso por trial expirado ou assinatura inativa.

## Mudança esperada

O sistema deve ganhar a estrutura mínima de SaaS para controlar acesso por plano/assinatura e trial inicial.

## Entradas e saídas

- Entrada:
  cadastro inicial do tenant e configuração de dias de trial por ambiente
- Saída:
  assinatura inicial de trial criada e bloqueio automático quando o acesso não estiver válido
- Erros esperados:
  plano de trial não encontrado, tenant sem assinatura, assinatura expirada, tenant em débito

## Limites da arquitetura

- Módulo(s) afetado(s):
  `subscriptions`, `tenants`, `auth`
- Contrato(s) novo(s) ou alterado(s):
  contratos de acesso/assinatura do tenant
- Adapter(s)/infra afetado(s):
  Prisma
- Endpoint(s)/evento(s) afetado(s):
  cadastro inicial do tenant e guard de rotas privadas

## Banco e migration

- Persistência afetada:
  tabelas de planos e assinaturas do tenant
- Toca schema Prisma? sim
- Toca migration? sim
- Estratégia de migration:
  `migration incremental`
- Observação de migration:
  migrations SQL devem ser salvas em UTF-8 sem BOM.

## Segurança e validação

- Exige autenticação? sim nas rotas privadas
- Exige autorização específica? sim, acesso válido do tenant
- Tem dado sensível? não

## Critérios de aceite

- [ ] O tenant criado recebe uma assinatura de trial automaticamente.
- [ ] A quantidade de dias do trial é configurável.
- [ ] O sistema tem tabelas para planos e assinaturas.
- [ ] O acesso privado é bloqueado quando o tenant não possui acesso válido.
- [ ] Não é criada API administrativa de planos neste momento.

## Fora de escopo

- cobrança
- integração com gateway de pagamento
- emissão de boleto, PIX ou cartão
- painel administrativo de planos
- upgrade/downgrade automatizado
