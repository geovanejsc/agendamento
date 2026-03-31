# Caso de Uso

## Tipo

- [x] criação
- [ ] alteração
- [ ] exclusão

## Módulo dono

`auth`

## Nome

`acessar-por-magic-link`

## Solicitação

Quando um administrador criar um novo usuário e escolher o tipo de acesso por magic link, o usuário deve receber um link por e-mail para acessar a aplicação sem precisar definir senha inicial.
Ao clicar nesse link, ele deve conseguir entrar no sistema pelo fluxo suportado pelo provider.

## Resultado esperado

O usuário criado com tipo de acesso `MAGIC_LINK` consegue acessar a aplicação pelo link recebido no e-mail.

## Regra de negócio

- O usuário criado com esse tipo de acesso deve receber magic link por e-mail.
- O magic link deve ser tratado pelo fluxo nativo do provider.
- O frontend deve concluir o fluxo de entrada a partir do retorno do provider.
- O backend deve aceitar normalmente a sessão/token emitido por esse fluxo.

## Estado atual

Hoje o sistema ainda não formalizou o magic link como tipo de acesso selecionável no cadastro interno de usuários.

## Mudança esperada

O magic link deve passar a ser uma opção real de onboarding/acesso para usuários internos criados pelo administrador do tenant.

## Entradas e saídas

- Entrada:
  usuário criado com `accessType` configurado como magic link
- Saída:
  link de acesso enviado e sessão válida ao concluir o fluxo
- Erros esperados:
  link inválido, link expirado, falha no envio do link, usuário não encontrado

## Limites da arquitetura

- Módulo(s) afetado(s):
  `auth`, `users`
- Contrato(s) novo(s) ou alterado(s):
  contratos para envio e tratamento de magic link
- Adapter(s)/infra afetado(s):
  Supabase Auth
- Endpoint(s)/evento(s) afetado(s):
  fluxo de magic link no módulo `auth`

## Banco e migration

- Persistência afetada:
  nenhuma persistência nova obrigatória, salvo rastreio futuro do tipo de acesso
- Toca schema Prisma? não
- Toca migration? não
- Estratégia de migration:
  `migration incremental`
- Observação de migration:
  não se aplica, salvo se a aplicação passar a persistir esse tipo de acesso. Migrations SQL devem ser salvas em UTF-8 sem BOM.

## Segurança e validação

- Exige autenticação? não no início do fluxo
- Exige autorização específica? não
- Tem dado sensível? sim

## Critérios de aceite

- [ ] O administrador pode escolher magic link como tipo de acesso.
- [ ] O usuário recebe o link por e-mail.
- [ ] O usuário consegue entrar na aplicação pelo magic link.
- [ ] Links inválidos ou expirados retornam erro coerente.

## Fora de escopo

- combinação de magic link com senha simultaneamente
- personalização avançada do template de e-mail

## Observações

O magic link deve continuar usando o fluxo nativo do Supabase para evitar reimplementar autenticação sensível no backend.
