# AGENTS.md

Leia este arquivo antes de criar, alterar, mover ou remover codigo neste repositorio.

## Objetivo do Repositorio
- Este projeto e o frontend-base do produto, usando Angular 21 + PrimeNG 21.
- Ele deve aproveitar o layout e a UX/UI do template Sakai como base visual, mas sem carregar demos e features desnecessarias.
- A prioridade e manter um frontend clean, configuravel e pronto para crescer em cima do `back-end-api`.
- Preserve a espinha do projeto: `core`, `layout`, `features`, `shared`.

## Regra de workspace compartilhado
- Este frontend foi pensado para trabalhar junto com o repositorio `back-end-api` no mesmo workspace.
- Quando uma solicitacao envolver contrato HTTP, auth, permissao, onboarding, billing, menus ou qualquer fluxo funcional, a implementacao deve considerar backend e frontend juntos.
- Nao tratar feature de negocio como mudanca isolada de tela quando ela depende da API real.

## Direcao Arquitetural
- `core` guarda autenticacao, guards, interceptors, contexto, http, runtime env e configuracao transversal.
- `layout` guarda shell da aplicacao, topbar, sidebar, menu, footer e configurador visual.
- `features` guarda as funcionalidades de negocio e deve ser a area principal de crescimento.
- `shared` guarda diretivas/pipes reutilizaveis leves.

## O que deve ser preservado
- roles, guards e access service
- interceptors e `ApiClientService`
- contexto autenticado e sessao
- runtime env via `env.js`
- theme config e theme runtime
- layout global baseado no Sakai
- standalone components

## O que evitar
- nao reintroduzir demos do template
- nao criar paginas de exemplo sem necessidade real
- nao duplicar clients HTTP ou contexto global
- nao espalhar chamadas diretas ao backend nos componentes
- nao alterar o layout global sem pedido explicito

## Integracao com o backend
- O frontend deve priorizar o consumo do `back-end-api` deste workspace.
- Use `ApiClientService` para chamadas HTTP.
- Reaproveite o fluxo de auth com Supabase quando o provider exigir callback no browser.
- Sempre que possivel, alinhe a feature com os endpoints reais do backend em vez de contratos especulativos.
- Quando o backend mudar envelope, erro, paginação ou regras de acesso, o frontend deve ser revisado junto.

## Convencoes de Feature
- Toda nova feature deve nascer em `src/app/features/<feature-name>/`.
- Estrutura minima recomendada:
  - `<feature-name>.model.ts`
  - `<feature-name>.service.ts`
  - `<feature-name>.routes.ts`
- Quando fizer sentido, adicione:
  - `pages/`
  - `components/`
  - `mocks/`
  - `types/`

## UI
- Mantenha PrimeNG + Tailwind + layout Sakai.
- Preserve dark mode e configuracao de tema em runtime.
- Prefira interfaces administrativas limpas, leves e bem espçadas.
- Evite excesso de widgets, ornamentos ou telas de demo.

## Regra principal do agente
1. leia este arquivo primeiro
2. reaproveite a base existente antes de criar nova estrutura
3. preserve o que e generico e remova o que for demo/ruido
4. integre com o backend real quando houver contrato suficiente
5. mantenha a base pronta para novos modulos SaaS
6. trate mudancas que dependem da API como implementacao ponta a ponta com o `back-end-api`
