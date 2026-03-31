# Caso de Uso

## Tipo

- [ ] criação
- [x] alteração
- [ ] exclusão

## Módulo dono

`auth`

## Nome

`enviar-email-definir-senha`

## Solicitação

Ao criar um novo usuário, o backend não deve mais exigir senha inicial ou temporária.
Em vez disso, deve criar o usuário, disparar um e-mail com link seguro e permitir que o próprio usuário defina sua senha ao acessar esse link.

## Resultado esperado

O usuário é cadastrado sem senha inicial e recebe um fluxo seguro para definir a própria senha antes do primeiro login.

## Regra de negócio

- O cadastro inicial não deve exigir senha.
- O backend deve criar a conta e o perfil interno do usuário.
- O backend deve iniciar o fluxo de definição de senha por e-mail.
- O usuário deve conseguir definir a própria senha ao abrir o link.
- Após definir a senha, a conta deve ficar pronta para uso normal.

## Estado atual

Hoje o registro exige `email`, `name` e `password`.
O módulo `auth` cria o usuário no provider de autenticação já com senha.

## Mudança esperada

O registro deve aceitar apenas os dados necessários para criação inicial do usuário.
Depois disso, o sistema deve iniciar o fluxo de definição de senha por e-mail.
O usuário só define a senha no passo seguinte, ao acessar o link recebido.

## Entradas e saídas

- Entrada:
  `name`, `email`
- Saída:
  confirmação de que o cadastro foi criado e o e-mail foi enviado
- Erros esperados:
  e-mail já existente, falha ao gerar link, falha ao enviar e-mail, usuário não encontrado, token inválido ou expirado

## Limites da arquitetura

- Módulo(s) afetado(s):
  `auth`, `users`
- Contrato(s) novo(s) ou alterado(s):
  `AuthProviderPort`, possível `EmailSenderPort`
- Adapter(s)/infra afetado(s):
  adapter do Supabase Auth, possível adapter de envio de e-mail
- Endpoint(s)/evento(s) afetado(s):
  `POST /auth/register`, possível `POST /auth/complete-registration`
- Persistência afetada:
  possível ajuste de status do usuário ou metadados do fluxo

## Segurança e validação

- Exige autenticação? não no cadastro inicial
- Exige autorização específica? não
- Tem dado sensível? sim

## Critérios de aceite

- [ ] O cadastro inicial funciona sem senha.
- [ ] O sistema envia e-mail com link para definição de senha.
- [ ] O link permite definir a senha com segurança.
- [ ] O usuário consegue concluir o cadastro e depois fazer login normalmente.
- [ ] Erros de link inválido, expirado ou e-mail duplicado retornam de forma consistente.

## Fora de escopo

- personalização visual do e-mail
- múltiplos templates de comunicação
- fluxo administrativo avançado de convites

## Observações

Se o provider de autenticação já gerar o link de definição de senha de forma segura, preferir esse caminho para manter a aplicação mais simples.
