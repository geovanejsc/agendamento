# Caso de Uso

## Tipo

- [x] criação
- [ ] alteração
- [ ] exclusão

## Módulo dono

`auth`

## Nome

`concluir-convite-de-acesso-com-senha`

## Solicitação

Quando um administrador criar um novo usuário e escolher o tipo de acesso por convite, o usuário deve receber um e-mail com link de convite.
Ao abrir esse link, ele deve ir para uma tela no frontend para definir sua senha e, depois disso, conseguir acessar o sistema normalmente.

## Resultado esperado

O usuário convidado consegue concluir o primeiro acesso definindo a senha e depois entrar no sistema com e-mail e senha.

## Regra de negócio

- O convite por e-mail deve ser enviado ao usuário criado pelo administrador.
- O link do convite deve seguir o fluxo do provider de autenticação.
- O frontend deve tratar a conclusão do link e permitir definição da senha.
- Após definir a senha, o acesso do usuário deve ficar liberado.
- O usuário deve conseguir fazer login normalmente depois disso.

## Estado atual

Hoje já existe um fluxo base de concluir convite com senha, mas ele ainda precisa ser alinhado ao cadastro interno de usuários pelo administrador do tenant.

## Mudança esperada

O fluxo de convite deve ser utilizado como uma das formas de onboarding do usuário interno criado pelo administrador.

## Entradas e saídas

- Entrada:
  senha final do usuário convidado e contexto/token já resolvido pelo fluxo do provider
- Saída:
  confirmação de senha salva e acesso liberado
- Erros esperados:
  convite inválido, convite expirado, convite já utilizado, senha inválida

## Limites da arquitetura

- Módulo(s) afetado(s):
  `auth`, `users`
- Contrato(s) novo(s) ou alterado(s):
  contratos de onboarding por convite
- Adapter(s)/infra afetado(s):
  Supabase Auth
- Endpoint(s)/evento(s) afetado(s):
  fluxo de conclusão de convite do módulo `auth`

## Banco e migration

- Persistência afetada:
  nenhuma persistência nova obrigatória
- Toca schema Prisma? não
- Toca migration? não
- Estratégia de migration:
  `migration incremental`
- Observação de migration:
  não se aplica, salvo necessidade futura de estado local. Migrations SQL devem ser salvas em UTF-8 sem BOM.

## Segurança e validação

- Exige autenticação? não no início; depende do fluxo do provider
- Exige autorização específica? não
- Tem dado sensível? sim

## Critérios de aceite

- [ ] O usuário convidado recebe o link de convite.
- [ ] O usuário consegue definir a senha.
- [ ] O usuário consegue entrar no sistema com e-mail e senha depois disso.
- [ ] Convites inválidos ou expirados retornam erro coerente.

## Fora de escopo

- reenvio avançado de convites
- auditoria completa de convites

## Observações

Este caso deve ser consumido como um dos `accessType` do cadastro de usuário interno.
