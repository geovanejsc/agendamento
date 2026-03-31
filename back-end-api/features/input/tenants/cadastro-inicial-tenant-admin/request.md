# Caso de Uso

## Tipo

- [x] criação
- [ ] alteração
- [ ] exclusão

## Módulo dono

`tenants`

## Nome

`cadastro-inicial-tenant-admin`

## Solicitação

Um novo cliente da aplicação deve conseguir fazer o cadastro inicial do seu tenant informando nome, CPF ou CNPJ, telefone, e-mail e senha.
Após esse cadastro, o sistema deve criar o tenant, criar o usuário inicial como administrador do tenant e disparar a validação de e-mail.
Todos os dados futuros do sistema devem ficar associados ao tenant para suportar multi-tenant e impedir acesso cruzado entre clientes.

## Resultado esperado

O sistema passa a ter um onboarding inicial de tenant, onde cada novo cliente cria seu próprio espaço na aplicação e o primeiro usuário já nasce como administrador desse tenant.
A base fica preparada para multi-tenant com isolamento de dados por tenant.

## Regra de negócio

- O cadastro inicial cria um tenant e um usuário administrador inicial.
- O tenant representa o cliente da aplicação.
- O tenant pode ser pessoa física ou pessoa jurídica.
- O tenant deve ter documento único, que pode ser CPF ou CNPJ.
- O usuário inicial deve receber perfil de administrador do tenant.
- O usuário inicial deve validar o e-mail.
- Os dados de negócio futuros devem estar associados ao `tenantId`.
- Um tenant não pode acessar dados de outro tenant.

## Estado atual

Hoje o sistema possui apenas `auth` e `users`.
O cadastro atual cria somente um usuário.
Não existe módulo `tenants`.
Não existe vínculo de usuário com tenant.
Não existe modelo de perfil/papel.
A tabela `users` ainda não possui `tenantId` nem estrutura de membership.

## Mudança esperada

O sistema deve ganhar um módulo `tenants` responsável pelo cadastro inicial do cliente e pela fronteira de multi-tenant.
O fluxo inicial deve criar tenant + usuário administrador inicial + vínculo entre ambos.
O restante do sistema deve passar a respeitar o contexto do tenant autenticado.

## Entradas e saídas

- Entrada:
  `name`, `document`, `documentType`, `phone`, `email`, `password`
- Saída:
  confirmação de cadastro inicial do tenant e instrução de validação de e-mail
- Erros esperados:
  documento já cadastrado, e-mail já cadastrado, CPF/CNPJ inválido, telefone inválido, falha na criação do tenant, falha na criação do usuário, falha na validação de e-mail

## Limites da arquitetura

- Módulo(s) afetado(s):
  `tenants`, `auth`, `users`
- Contrato(s) novo(s) ou alterado(s):
  contratos do módulo `tenants`, contratos de `auth` para fluxo de validação, contratos de `users` para vínculo com tenant
- Adapter(s)/infra afetado(s):
  Prisma, Supabase Auth
- Endpoint(s)/evento(s) afetado(s):
  novo endpoint de cadastro inicial do tenant, possível ajuste em autenticação e contexto autenticado

## Banco e migration

- Persistência afetada:
  novas tabelas de tenant e vínculo de usuário com tenant; possível ajuste em `users`
- Toca schema Prisma? sim
- Toca migration? sim
- Estratégia de migration:
  `migration incremental`
- Observação de migration:
  como o projeto já existia com bootstrap inicial de `auth` e `users`, a evolução de `tenants` deve entrar em uma nova migration, sem sobrescrever a migration inicial.

## Segurança e validação

- Exige autenticação? não no cadastro inicial
- Exige autorização específica? não no cadastro inicial
- Tem dado sensível? sim

## Critérios de aceite

- [ ] É possível cadastrar um tenant com CPF ou CNPJ.
- [ ] O cadastro inicial cria tenant e usuário administrador.
- [ ] O e-mail do usuário inicial entra em fluxo de validação.
- [ ] O contexto autenticado passa a conhecer o tenant do usuário.
- [ ] O sistema fica preparado para isolar os dados por tenant.
- [ ] Documento e e-mail duplicados são rejeitados com erro consistente.

## Fora de escopo

- múltiplos usuários no mesmo tenant no primeiro passo
- convite de colaboradores
- múltiplos perfis avançados além do administrador inicial
- billing, assinatura e cobrança

## Observações

Para multi-tenant saudável, preferir modelagem com `tenants` e tabela de vínculo entre usuário e tenant em vez de acoplar tudo diretamente em `users`, a menos que o produto garanta para sempre um usuário pertencendo a apenas um tenant.
