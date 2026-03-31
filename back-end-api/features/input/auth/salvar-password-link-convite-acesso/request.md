# Caso de Uso

## Tipo

- [x] criação
- [ ] alteração
- [ ] exclusão

## Módulo dono

`auth`

## Nome

`salvar-password-link-convite-acesso`

## Solicitação

Quando um administrador criar um novo usuário dentro do sistema, esse usuário deve receber um convite de acesso por e-mail.
Ao clicar no link do convite, ele será direcionado para uma tela no frontend onde poderá definir sua senha.
Depois de salvar a senha, o usuário deve conseguir acessar o sistema normalmente com suas credenciais.

## Resultado esperado

O usuário convidado consegue concluir seu primeiro acesso a partir do link recebido por e-mail, definir sua senha e depois entrar no sistema com e-mail e senha.

## Regra de negócio

- O usuário convidado recebe um link de acesso por e-mail.
- O link de convite é tratado pelo fluxo de autenticação do provider.
- O frontend recebe o retorno do link e exibe a tela para definição da senha.
- O usuário deve conseguir informar e confirmar a nova senha.
- Após salvar a senha com sucesso, o acesso do usuário deve ficar liberado.
- O usuário deve conseguir fazer login normalmente depois disso.
- O convite não deve permitir reutilização indevida se o token estiver expirado ou inválido.

## Estado atual

Hoje o sistema já possui fluxo de criação de usuário e envio de convite/link por e-mail em alguns cenários.
Ainda não existe um caso de uso formalizado para concluir o convite salvando a senha final do usuário convidado.

## Mudança esperada

O sistema deve suportar a conclusão do convite de acesso, permitindo que o usuário defina sua senha a partir do fluxo iniciado pelo link recebido no e-mail.
O backend deve oferecer o suporte necessário para persistir essa senha no provider de autenticação e permitir o acesso posterior ao sistema.

## Entradas e saídas

- Entrada:
  nova senha informada pelo usuário convidado, e contexto/token/sessão já resolvido pelo fluxo do provider no frontend
- Saída:
  confirmação de senha salva com sucesso e usuário apto a acessar o sistema
- Erros esperados:
  link inválido, link expirado, convite já utilizado, senha inválida, usuário não encontrado, falha ao salvar senha

## Limites da arquitetura

- Módulo(s) afetado(s):
  `auth`
- Contrato(s) novo(s) ou alterado(s):
  contratos de conclusão de convite/acesso no módulo `auth`
- Adapter(s)/infra afetado(s):
  Supabase Auth
- Endpoint(s)/evento(s) afetado(s):
  possível `POST /auth/complete-invite` ou reaproveitamento do fluxo de reset/save password já existente

## Banco e migration

- Persistência afetada:
  nenhuma persistência nova obrigatória na aplicação, salvo se houver necessidade de refletir status local
- Toca schema Prisma? não
- Toca migration? não
- Estratégia de migration:
  `migration incremental`
- Observação de migration:
  não se aplica neste caso, a menos que a aplicação passe a persistir estado local adicional. Migrations SQL devem ser salvas em UTF-8 sem BOM.

## Segurança e validação

- Exige autenticação? não no início do fluxo; depende do retorno/token resolvido pelo provider
- Exige autorização específica? não
- Tem dado sensível? sim

## Critérios de aceite

- [ ] O usuário convidado consegue abrir o fluxo a partir do link recebido.
- [ ] O usuário consegue definir sua senha com sucesso.
- [ ] Após definir a senha, o usuário consegue fazer login normalmente.
- [ ] Links inválidos, expirados ou já utilizados retornam erro coerente.
- [ ] O backend não reimplementa desnecessariamente a validação do link que já é tratada pelo provider.

## Fora de escopo

- personalização visual da tela de convite
- convite de múltiplos usuários em lote
- gestão avançada de expiração e reenvio de convites
- persistência local de auditoria do convite

## Observações

O link de convite deve continuar sendo tratado pelo fluxo nativo do Supabase no frontend.
Este caso de uso cobre a conclusão do acesso, com definição da senha final e liberação do login do usuário.
