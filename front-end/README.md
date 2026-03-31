# front-end

Frontend base para novos produtos SaaS com Angular 21, PrimeNG 21 e layout baseado no Sakai.

## O que esta base entrega
- shell administrativo pronto
- auth integrada ao `back-end-api`
- guards, roles e interceptors prontos
- `ApiClientService` com envelope `ok/data`
- loading global e tratamento central de erro
- tema e runtime env por `env.js`
- paginas base de auth, profile, users e subscriptions

## Requisitos
- Node 22+
- npm 10+
- backend `back-end-api` configurado no mesmo workspace

## 1. Instale dependencias
```bash
npm install
```

## 2. Configure o ambiente
Crie um `.env` local a partir de `.env.example`.

Campos principais:
- `API_BASE_URL`
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `PORT`

O `server.js` publica esses valores em `/env.js`.

## 3. Ajuste os fallbacks locais
Se quiser usar `ng serve`, revise [environment.ts](/d:/core/front-end/src/app/environments/environment.ts).

Os valores ali sao apenas fallback de desenvolvimento.

## 4. Suba o frontend
Modo Angular dev server:
```bash
npm run start:dev
```

Modo server Node com `env.js`:
```bash
npm start
```

App padrao:
- `http://localhost:4200`

## 5. Integracao com o backend
Confirme que `API_BASE_URL` aponta para a API correta, por exemplo:
```env
API_BASE_URL=http://localhost:3000
```

Tambem configure os callbacks no Supabase para:
- `/auth/email/callback`
- `/auth/email/invite`
- `/auth/email/magic-link`
- `/auth/reset-password`

## Fluxo de bootstrap com o backend
Passo a passo recomendado no workspace:
1. clonar `back-end-api`
2. clonar `front-end`
3. configurar `.env` do backend
4. ajustar `prisma/bootstrap.config.ts` no backend
5. rodar migration e seed no backend
6. configurar `.env` do frontend
7. subir backend
8. subir frontend
9. validar onboarding, login, users e subscriptions

## AGENTS
Este repositorio possui [AGENTS.md](/d:/core/front-end/AGENTS.md).

Toda IA que atuar aqui deve:
- considerar o `back-end-api` do mesmo workspace
- respeitar a base `core/layout/features/shared`
- implementar o fluxo ponta a ponta quando a feature envolver contrato HTTP, auth, permissao ou UX de negocio
