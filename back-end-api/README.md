# back-end-api

Backend base para novos produtos SaaS com NestJS, Prisma, Supabase Auth e Stripe.

## O que esta base entrega
- autenticacao com Supabase Auth
- usuarios internos da aplicacao
- multi-tenant inicial com `tenants` e `tenant_memberships`
- trial e assinatura com Stripe
- padrao de resposta `ok/data` e `ok/error`
- `correlationId` e logging basico por request
- seed configuravel de planos e configuracoes base

## Requisitos
- Node 22+
- npm 10+
- PostgreSQL
- projeto no Supabase
- conta Stripe (se usar billing)

## 1. Instale dependencias
```bash
npm install
```

## 2. Configure o `.env`
Crie um `.env` a partir de `.env.example`.

Campos principais:
- `DATABASE_URL`
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_JWT_SECRET`
- `SUPABASE_EMAIL_REDIRECT_URL`
- `SUPABASE_EMAIL_REDIRECT_URL_INVITE`
- `SUPABASE_EMAIL_REDIRECT_URL_MAGIC_LINK`
- `SUPABASE_RESET_PASSWORD_REDIRECT_URL`
- `CORS_ALLOWED_ORIGINS`
- `DAY_OF_TRIAL`
- `TRIAL_PLAN_CODE`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `STRIPE_PUBLISHABLE_KEY`
- `STRIPE_PRICING_TABLE_ID`

## 3. Ajuste o bootstrap do seed
Edite [prisma/bootstrap.config.ts](/d:/core/back-end-api/prisma/bootstrap.config.ts).

Voce pode configurar:
- quais planos vao existir no novo SaaS
- se vai haver trial
- quantos dias de trial
- qual o codigo do plano de trial
- quais roles vao ser consideradas na documentacao do bootstrap

Observacao importante:
- hoje os planos sao realmente configuraveis por seed
- as roles ainda dependem do enum `TenantMembershipRole` do Prisma
- se quiser roles totalmente livres por nicho, sera preciso evoluir a modelagem para tabela de roles/permissoes

## 4. Gere o banco
Se este for o primeiro ambiente do projeto:
```bash
npx prisma migrate deploy
npx prisma generate
```

## 5. Rode o seed oficial
```bash
npm run prisma:seed
```

Esse seed:
- cria ou atualiza os planos base
- valida o plano de trial configurado
- valida se as roles configuradas existem no enum atual

## 6. Suba a API
```bash
npm run start:dev
```

API padrao:
- `http://localhost:3000`

## 7. Validacoes iniciais recomendadas
- `GET /health`
- cadastro inicial de tenant
- confirmacao de e-mail
- login
- `GET /users/me`
- `GET /subscriptions/me`

## Fluxo com o front-end
Este projeto foi pensado para rodar junto com o repositorio `front-end` no mesmo workspace.

A evolucao funcional deve considerar:
- contrato HTTP real
- auth e callbacks do Supabase
- menus/permissoes no frontend
- rotas e validacoes no backend

## Seed configuravel
Arquivo principal:
- [prisma/bootstrap.config.ts](/d:/core/back-end-api/prisma/bootstrap.config.ts)

Exemplo do que configurar:
- `subscriptions.trial.enabled`
- `subscriptions.trial.days`
- `subscriptions.trial.planCode`
- `subscriptions.plans`
- `access.roles`

## Notas sobre migrations
Mesmo no bootstrap inicial, mantenha migrations.

Regra:
- migration cria estrutura
- seed cria dados base configuraveis

## AGENTS
Este repositorio possui [AGENTS.md](/d:/core/back-end-api/AGENTS.md).

Toda IA que atuar aqui deve:
- respeitar a arquitetura modular
- considerar o `front-end` do mesmo workspace
- implementar fluxos ponta a ponta quando a feature exigir
