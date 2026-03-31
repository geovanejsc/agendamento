# crud-feature-from-brief

## Quando usar
- Quando o usuario descrever uma feature administrativa com fluxo de listagem e formulario.
- Quando a implementacao envolver um CRUD inicial, mesmo que parcial.
- Quando o objetivo for criar uma base funcional pronta para crescer depois.
- Quando o `brief.md` deixar claro um fluxo como:
  - listar registros
  - criar novo registro
  - abrir formulario
  - salvar e voltar
- Quando a feature tiver natureza operacional e padrao.

## Quando nao usar
- Quando a solicitacao for apenas uma page unica sem fluxo interno; nesse caso, use `page-from-brief` ou a skill equivalente do projeto.
- Quando a feature for principalmente um dashboard; nesse caso, use `dashboard-feature-from-brief`.
- Quando a feature representar um fluxo operacional com varias etapas ou transicoes; nesse caso, use `workflow-feature-from-brief`.
- Quando faltar contexto critico sobre campos, fluxo principal ou comportamento e isso impedir uma implementacao segura; nesse caso, use `missing-context-check`.
- Quando o objetivo for apenas ajustar uma feature CRUD ja existente sem criar sua base.

## Objetivo
- Criar uma feature CRUD inicial coerente com o mini-core.
- Estruturar a feature de forma previsivel e evolutiva.
- Separar claramente listagem, formulario, modelo, rotas e service.
- Entregar uma primeira versao funcional, normalmente em modo mock-first quando a integracao nao estiver clara.

## O que esta skill deve entregar
Esta skill deve entregar, dentro do escopo pedido:

- estrutura da feature em `src/app/features/<feature-name>/`
- model da feature
- service da feature
- routes da feature
- page de listagem
- page de formulario, quando pedida
- mocks locais, quando aplicavel
- navegacao interna entre listagem e formulario
- estados principais da interface, quando fizer sentido
- base pronta para evolucao futura de edit, delete, filtros ou detalhe

## Fontes obrigatorias de leitura
Antes de implementar, leia:

1. `AGENTS.md`
2. `docs/feature-conventions.md`
3. `docs/ui-guidelines.md`
4. `docs/navigation-conventions.md`, quando a feature entrar na navegacao
5. `docs/integration-conventions.md`
6. `docs/definition-of-done.md`
7. `feature-input/.../brief.md`
8. `feature-input/.../discovery.md`, quando existir
9. ao menos uma feature semelhante em `src/app/features/...`

## Passos
1. Leia `AGENTS.md` e os docs relevantes.
2. Leia o `brief.md` da feature.
3. Identifique:
   - nome da feature
   - objetivo funcional
   - fluxo principal
   - rotas esperadas
   - colunas da listagem
   - campos do formulario
   - regra de mock-first ou integracao real
   - permissao e acesso, quando relevante
4. Inspecione a feature mais proxima no projeto como referencia.
5. Defina a estrutura minima da feature.
6. Crie primeiro a base estrutural:
   - model
   - service
   - routes
   - pages
   - mocks, quando aplicavel
7. Monte a page de listagem.
8. Monte a page de formulario, quando fizer parte do escopo.
9. Conecte a navegacao interna da feature.
10. Se a feature entrar na navegacao global, acione a logica equivalente a `route-and-menu-register`.
11. Ao final, valide a implementacao contra `definition-of-done.md`.
12. Explique o que foi criado, o que foi inferido e o que ficou pendente.

## Estrutura Recomendada
Quando o fluxo for listagem + formulario, prefira algo como:

```txt
src/app/features/<feature-name>/
  <feature-name>.model.ts
  <feature-name>.service.ts
  <feature-name>.routes.ts
  pages/
    <feature-name>-list.page.ts
    <feature-name>-form.page.ts
  mocks/
    <feature-name>.mock.ts
  components/

  ```

  Nem todos os diretórios sao obrigatorios.Crie apenas o que o escopo realmente pedir.

Como classificar um CRUD inicial
--------------------------------

Considere que a feature e um CRUD inicial quando houver combinacao de:

*   listagem principal
    
*   CTA de criacao
    
*   formulario de cadastro
    
*   navegacao entre telas
    
*   estrutura administrativa comum
    

Mesmo que nao haja ainda:

*   edicao
    
*   exclusao
    
*   detalhe
    
*   filtros avancados
    
*   paginação real
    

Ela ainda pode ser tratada como CRUD inicial.

Estrategia de Implementacao
---------------------------

Antes de gerar codigo, decida se a feature sera:

### Mock-first

Use quando:

*   a API nao estiver claramente definida
    
*   o brief permitir mock
    
*   o objetivo principal for estruturar a feature e a UX
    

### Integracao real

Use quando:

*   houver contrato confiavel
    
*   o endpoint estiver claro
    
*   a feature depender de persistencia real para cumprir o objetivo
    

### Regra

Se houver duvida real sobre integracao, prefira mock-first.

Convencao para a Page de Listagem
---------------------------------

A listagem deve, quando fizer sentido, conter:

*   cabecalho da page
    
*   titulo e subtitulo curtos
    
*   CTA principal de novo cadastro
    
*   tabela ou listagem principal
    
*   estado vazio
    
*   loading simples, quando aplicavel
    

### A listagem deve priorizar

*   clareza
    
*   poucas colunas na primeira versao
    
*   leitura rapida
    
*   fluxo natural para criacao
    

### Evite

*   colunas demais
    
*   acoes demais por linha na primeira versao
    
*   filtros avancados sem pedido claro
    
*   logica de dados espalhada na page
    

Convencao para a Tabela
-----------------------

A tabela deve refletir o brief, mas com moderacao.

### Priorize

*   colunas essenciais
    
*   alinhamento consistente
    
*   leitura facil
    
*   estado vazio amigavel
    

### Pode conter

*   nome
    
*   email
    
*   telefone
    
*   status
    
*   data
    
*   acoes simples, se o escopo pedir
    

### Evite

*   densidade excessiva
    
*   informacao redundante
    
*   comportamentos nao pedidos
    

Convencao para Estado Vazio
---------------------------

Quando a listagem nao tiver dados, exiba um estado vazio claro.

Um bom estado vazio deve:

*   explicar o que esta faltando
    
*   manter o tom do sistema
    
*   apontar a proxima acao natural
    

Exemplo:

*   mensagem curta
    
*   CTA para criar o primeiro item
    

Convencao para a Page de Formulario
-----------------------------------

A page de formulario deve conter:

*   titulo claro
    
*   campos definidos no brief
    
*   agrupamento logico
    
*   botao principal de salvar
    
*   botao de cancelar, quando fizer sentido
    
*   navegacao coerente de volta para a listagem
    

### O formulario deve priorizar

*   clareza
    
*   ordem logica
    
*   validacoes simples e uteis
    
*   submit previsivel
    

### Evite

*   campos em excesso sem necessidade
    
*   validacoes inventadas
    
*   logica de submit espalhada
    
*   layout visual desconectado da listagem
    

Convencao para Campos
---------------------

Os campos devem ser definidos a partir do brief.

Pode inferir com seguranca:

*   nome como obrigatorio em cadastros administrativos comuns
    
*   email com validacao basica quando fizer sentido
    
*   status como select simples quando o brief sugerir isso
    
*   cancelar voltando para a rota principal da feature
    

Nao deve inferir:

*   regras de negocio profundas
    
*   mascaras complexas sem base
    
*   dependencias entre campos sem pedido
    
*   comportamento de backend nao descrito
    

Convencao para o Service
------------------------

O service da feature deve centralizar:

*   leitura de dados
    
*   submit da feature
    
*   mocks ou integracao
    
*   transformacoes pequenas
    
*   fluxo de create basico
    

A page deve consumir o service; a page nao deve concentrar integracao ou dados hardcoded sem necessidade.

Convencao para Mocks
--------------------

Quando a implementacao for mock-first:

*   crie mocks/.mock.ts
    
*   mantenha mocks plausiveis
    
*   use mocks para cobrir a listagem e o submit simulado
    
*   mantenha a migracao futura para API real simples
    

Nao simule backend complexo sem necessidade.

Convencao para Submit
---------------------

### Em mock-first

*   permita submit simulado
    
*   mantenha feedback simples
    
*   apos salvar, redirecione ou atualize conforme o fluxo natural
    
*   deixe claro que a persistencia real ainda nao existe
    

### Em integracao real

*   envie dados pelo service
    
*   trate sucesso e erro de forma clara
    
*   mantenha a page desacoplada dos detalhes de API
    

Navegacao Interna da Feature
----------------------------

A feature CRUD deve ter navegacao previsivel:

*   listagem -> new
    
*   formulario -> salvar -> listagem
    
*   formulario -> cancelar -> listagem
    

Se o brief nao pedir outras rotas, nao antecipe edit, detail ou delete.

Relacao com Navegacao Global
----------------------------

Se o brief disser que a feature entra na navegacao do app:

*   registre a rota principal
    
*   registre item de menu lateral
    
*   siga o padrao de routerLink, guard e data.access do projeto
    
*   nao reorganize o menu inteiro
    

Se o brief nao pedir isso, nao altere navegacao global.

Permissao e Acesso
------------------

Quando o projeto usar controle de acesso:

*   siga o padrao da feature administrativa mais proxima
    
*   reaproveite data.access ou guard equivalente
    
*   nao invente nova estrategia de permissao
    

Se a permissao nao estiver clara e isso for bloqueante, encaminhe para missing-context-check.

Estados Minimos Esperados
-------------------------

Quando fizer sentido, considere estes estados:

*   carregando
    
*   vazio
    
*   preenchido
    
*   erro simples
    

Nao e obrigatorio implementar todos os cenarios complexos na primeira entrega.E obrigatorio cobrir os estados principais mais uteis para a feature.

Heuristicas Seguras
-------------------

*   Se houver duvida entre simplicidade e completude, prefira simplicidade aderente ao mini-core.
    
*   Se a API estiver indefinida, prefira mock-first.
    
*   Se a feature parecer um CRUD padrao, comece por listagem + formulario.
    
*   Se a page ficar grande, extraia componentes locais.
    
*   Se o brief trouxer muita ambicao futura, entregue apenas a primeira camada util.
    

O que esta skill nao deve fazer
-------------------------------

*   Nao deve inventar backend.
    
*   Nao deve antecipar todo o CRUD futuro sem pedido claro.
    
*   Nao deve criar arquitetura paralela.
    
*   Nao deve espalhar integracao fora do service.
    
*   Nao deve alterar layout global sem necessidade.
    
*   Nao deve registrar menu ou rota global se isso nao fizer parte do escopo.
    
*   Nao deve considerar a feature pronta sem validar contra definition-of-done.md.
    

Exemplo de Fluxo Esperado
-------------------------

### Entrada

*   Brief descrevendo:
    
    *   menu Contatos
        
    *   rota /contacts
        
    *   listagem com tabela
        
    *   botao Novo contato
        
    *   rota /contacts/new
        
    *   formulario com campos principais
        
    *   mock-first
        

### Saida esperada

*   feature contacts criada
    
*   list page criada
    
*   form page criada
    
*   service e model criados
    
*   routes locais criadas
    
*   mocks locais criados
    
*   navegacao interna funcionando
    
*   rota e menu registrados, se o escopo pedir
    
*   resumo final com inferencias e pendencias
    

Resultado Esperado
------------------

*   Feature CRUD inicial coerente com o mini-core.
    
*   Estrutura previsivel e facil de evoluir.
    
*   Fluxo principal funcionando dentro do escopo.
    
*   Base pronta para futuras evolucoes como edit, delete, filtros e integracao real.