# AGENTS.md

## Objetivo

Este projeto deve gerar um backend NestJS moderno, modular, simples de evoluir e pronto para servir como base para novos módulos.

O objetivo inicial do bootstrap é entregar uma API funcional com:

- autenticação
- usuários
- login
- cadastro de usuário
- recuperação/reset de senha
- usuário atual
- atualização básica de usuário
- rotas protegidas e rotas públicas
- estrutura limpa para crescer depois com novos módulos como `visitors`, `tasks`, `events` e outros

A prioridade é fazer mais com menos:
- pouca burocracia desnecessária
- pouco acoplamento
- código claro
- arquitetura sólida
- resultado utilizável rapidamente

---

## Stack obrigatória

- NestJS
- TypeScript strict
- Prisma
- PostgreSQL
- Supabase Auth
- variáveis de ambiente por `.env`

Observação importante:
- Prisma e Supabase são escolhas do bootstrap inicial
- a arquitetura deve permitir trocar Prisma ou Supabase no futuro com o menor impacto possível
- o código de domínio e de aplicação não deve depender diretamente dessas ferramentas

---

## Filosofia do projeto

Este backend deve ser uma API única, mas com organização interna fortemente modular.

O projeto deve seguir uma abordagem enxuta inspirada em Clean Architecture / DDD, com foco em:
- separar regra de negócio de detalhe técnico
- depender de contratos e não de implementações concretas sempre que fizer sentido
- isolar Prisma, Supabase e qualquer provider externo na borda da aplicação
- manter controllers finos
- concentrar a lógica em use cases, application services ou domain services
- permitir crescimento para 8 módulos ou mais sem virar uma malha de dependências difíceis de manter

O foco não é criar arquitetura exagerada. O foco é criar fronteiras claras.

---

## Regra de workspace compartilhado

Este backend foi pensado para trabalhar junto com o repositório `front-end` no mesmo workspace.

Quando uma solicitação envolver:
- contrato HTTP
- autenticação
- autorização
- onboarding
- callbacks do Supabase
- billing/Stripe
- paginação
- menus, telas ou UX dependentes do backend

então a implementação deve ser tratada como fluxo ponta a ponta.

Regra prática:
- não assumir que a mudança termina no backend
- revisar também o impacto no `front-end`
- preservar compatibilidade entre contrato da API e consumo do frontend

---

## Diretriz arquitetural obrigatória

Quando eu pedir para gerar ou evoluir este backend, quero que a implementação siga estas regras:

### 1. Módulos são fronteiras reais
Cada módulo deve representar um contexto/responsabilidade clara.

Exemplos:
- `auth` cuida de autenticação e identidade
- `users` cuida do perfil interno do usuário da aplicação
- módulos futuros como `tasks`, `events` e `visitors` devem seguir a mesma lógica

### 2. Módulos não devem depender diretamente de detalhes internos uns dos outros
Se um módulo precisar usar algo de outro módulo, a comunicação deve acontecer por contrato explícito.

Exemplos válidos de contrato:
- interface
- token de provider
- port
- facade
- query service
- application contract

Evitar:
- acoplamento direto em classes concretas de outro módulo quando isso puder ser evitado
- acessar Prisma de outro módulo por fora da fronteira daquele módulo
- importar implementação interna de outro módulo sem necessidade

### 3. Repository é para persistência, não para integração entre módulos
Entre módulos, prefira contratos de capacidade de negócio.

Exemplo conceitual melhor:
- `UsersReader`
- `UsersProfileGateway`
- `AuthIdentityPort`

Exemplo conceitual pior:
- usar `UsersRepository` como API interna entre módulos só para atravessar fronteira

### 4. Infraestrutura deve ficar isolada
Prisma, Supabase, HTTP clients, filas, storage e qualquer dependência externa devem ficar encapsulados na infraestrutura.

A camada de aplicação não deve conhecer SDKs externos sem necessidade.

### 5. O sistema deve nascer preparado para troca de provider
Quero poder, no futuro:
- trocar Supabase Auth por outro provider
- trocar Prisma por outro mecanismo de persistência
- mudar integrações externas sem reescrever a regra de negócio principal

Por isso:
- contratos devem viver mais perto da aplicação/domínio
- implementações concretas devem viver mais perto da infraestrutura

---

## Estrutura esperada

A estrutura pode variar, mas deve respeitar a separação entre domínio, aplicação, contratos e infraestrutura.

Uma estrutura aceitável é algo próximo de:

```txt
src/
  app.module.ts
  main.ts

  infrastructure/
    config/
    prisma/
    supabase/

  modules/
    auth/
      application/
      domain/
      contracts/
      infrastructure/
      presentation/

    users/
      application/
      domain/
      contracts/
      infrastructure/
      presentation/

  shared/
```

Ou uma versão mais enxuta, desde que preserve as fronteiras.

O importante não é o nome da pasta.
O importante é existir separação entre:
- entrada HTTP
- casos de uso / aplicação
- contratos
- implementação de infraestrutura
- persistência / provider

### Regra obrigatória para novos módulos
Todo módulo novo deve nascer, sempre que fizer sentido, já separado em:
- `application`
- `contracts`
- `infrastructure`
- `presentation`

Regras:
- `presentation` recebe HTTP/eventos e valida entrada
- `application` orquestra os casos de uso
- `contracts` define portas, contratos e tokens
- `infrastructure` implementa detalhes concretos
- controllers não devem depender de implementação concreta
- services de aplicação não devem depender diretamente de Prisma, Supabase ou SDK externo
- comunicação entre módulos deve preferencialmente acontecer por contratos explícitos

---

## Seed e bootstrap base

Este projeto pode nascer com seed configurável em `prisma/bootstrap.config.ts`.

Regras:
- migration cria estrutura
- seed cria dados-base configuráveis
- planos e trial devem ser configurados por seed
- roles no seed hoje servem como validação e documentação do bootstrap
- se o projeto precisar roles livres por nicho, a modelagem deve evoluir de enum para tabela de roles/permissões

---

## Regra principal do agente

Quando eu pedir para gerar ou evoluir este projeto:

1. leia este arquivo primeiro
2. mantenha o escopo funcional e claro
3. entregue resultado utilizável
4. preserve modularização forte
5. use contratos explícitos entre módulos quando houver colaboração
6. isole infraestrutura e providers externos
7. mantenha a rastreabilidade de caso de uso em `features/input` quando fizer sentido
8. trate solicitações que cruzam API e UI como fluxo ponta a ponta com o `front-end`
9. prefira clareza arquitetural a atalhos acoplados

O foco é:
**velocidade com boa base arquitetural**, não perfeccionismo pesado e nem acoplamento rápido que vire problema depois.